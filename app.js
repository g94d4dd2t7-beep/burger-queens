
// ==========================================
// BURGER QUEENS - FREEDOM WALL
// ==========================================

const SUPABASE_URL = "https://illpkivtycpwpgwjmpxd.supabase.co";
const SUPABASE_KEY = "sb_publishable_BAAHvw1QzACvmaFm9YrP-w_EftJLAf5";
const BUCKET_NAME = "post-photos";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ELEMENTS

const messageInput = document.getElementById("message");
const nicknameInput = document.getElementById("nickname");
const postsContainer = document.getElementById("postsContainer");
const postButton = document.getElementById("postButton");
const charCount = document.getElementById("charCount");
const searchInput = document.getElementById("searchInput");

const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("photoPreview");
const photoPreviewContainer = document.getElementById("photoPreviewContainer");
const removePhotoButton = document.getElementById("removePhotoButton");
const messageComposer = document.getElementById("messageComposer");

let selectedPhoto = null;
let previewURL = null;

// ESCAPE HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ANONYMOUS OR NICKNAME OPTION

document.querySelectorAll('input[name="postType"]').forEach(option => {
    option.addEventListener("change", () => {
        if (option.checked) {
            nicknameInput.style.display =
                option.value === "nickname" ? "block" : "none";
        }
    });
});

// CHARACTER COUNTER

messageInput.addEventListener("input", () => {
    charCount.textContent = messageInput.value.length;
});

// PHOTO PREVIEW

function handlePhotoFile(file) {
    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Please choose a JPEG, PNG, or WEBP image.");
        return;
    }

    if (file.size > MAX_FILE_SIZE) {
        alert("Your photo must be 5 MB or smaller.");
        return;
    }

    selectedPhoto = file;

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    previewURL = URL.createObjectURL(file);
    photoPreview.src = previewURL;
    photoPreviewContainer.hidden = false;
}

// SELECT PHOTO USING THE + BUTTON

photoInput.addEventListener("change", () => {
    handlePhotoFile(photoInput.files[0]);
});

// DRAG AND DROP PHOTO INTO THE COMPOSER

["dragenter", "dragover"].forEach(eventName => {
    messageComposer.addEventListener(eventName, event => {
        event.preventDefault();
        messageComposer.classList.add("drag-over");
    });
});

["dragleave", "drop"].forEach(eventName => {
    messageComposer.addEventListener(eventName, event => {
        event.preventDefault();
        messageComposer.classList.remove("drag-over");
    });
});

messageComposer.addEventListener("drop", event => {
    const file = event.dataTransfer.files[0];

    if (file) {
        handlePhotoFile(file);
    }
});

// REMOVE PHOTO

function clearPhoto() {
    selectedPhoto = null;
    photoInput.value = "";
    photoPreview.src = "";
    photoPreviewContainer.hidden = true;

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }
}

removePhotoButton.addEventListener("click", clearPhoto);

// UPLOAD PHOTO

async function uploadPhoto(file) {
    const extension = file.type === "image/jpeg"
        ? "jpg"
        : file.type === "image/png"
            ? "png"
            : "webp";

    const uniqueName =
        Date.now() + "-" +
        Math.random().toString(36).substring(2, 12) +
        "." + extension;

    const { data, error } = await supabaseClient
        .storage
        .from(BUCKET_NAME)
        .upload(uniqueName, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type
        });

    if (error) throw error;

    const { data: publicData } = supabaseClient
        .storage
        .from(BUCKET_NAME)
        .getPublicUrl(data.path);

    return publicData.publicUrl;
}

// CREATE POST

async function createPost() {
    const message = messageInput.value.trim();

    const selectedType = document.querySelector(
        'input[name="postType"]:checked'
    ).value;

    const nickname = selectedType === "nickname"
        ? nicknameInput.value.trim()
        : "Anonymous";

    if (!message && !selectedPhoto) {
        alert("Please write something or choose a photo first! ♡");
        return;
    }

    if (selectedType === "nickname" && !nickname) {
        alert("Please enter your nickname! ♡");
        return;
    }

    if (selectedPhoto && selectedPhoto.size > MAX_FILE_SIZE) {
        alert("Your photo must be 5 MB or smaller.");
        return;
    }

    postButton.disabled = true;

    try {
        let photoURL = null;

        if (selectedPhoto) {
            postButton.textContent = "UPLOADING PHOTO... ♡";
            photoURL = await uploadPhoto(selectedPhoto);
        }

        postButton.textContent = "PUBLISHING POST... ♡";

        const { error } = await supabaseClient
            .from("freedom_wall")
            .insert([{
                nickname: nickname,
                message: message,
                photo_url: photoURL
            }]);

        if (error) throw error;

        messageInput.value = "";
        nicknameInput.value = "";
        charCount.textContent = "0";
        searchInput.value = "";

        document.querySelector(
            'input[name="postType"][value="anonymous"]'
        ).checked = true;

        nicknameInput.style.display = "none";

        clearPhoto();

        alert("Your post has been shared! ♡");

        await loadPosts();

    } catch (error) {
        console.error("Posting error:", error);

        alert(
            "Something went wrong while posting. Please try again. " +
            (error.message || "")
        );

    } finally {
        postButton.disabled = false;
        postButton.textContent = "POST TO FREEDOM WALL ♡";
    }
}

// FORMAT DATE

function formatDate(date) {
    return new Date(date).toLocaleString("en-PH", {
        timeZone: "Asia/Manila",
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

// DISPLAY POSTS

function displayPosts(posts) {
    if (!posts || posts.length === 0) {
        postsContainer.innerHTML = `
            <div class="empty-posts">
                <p>♡ No posts found yet.</p>
                <p>Be the first to share something!</p>
            </div>
        `;
        return;
    }

    postsContainer.innerHTML = posts.map(post => `
        <article class="post-card">
            <h3>${escapeHTML(post.nickname || "Anonymous")}</h3>

            ${post.message
                ? `<p class="post-message">${escapeHTML(post.message)}</p>`
                : ""
            }

            ${post.photo_url
                ? `<img
                    class="post-photo"
                    src="${escapeHTML(post.photo_url)}"
                    alt="Photo uploaded with this post"
                    loading="lazy"
                >`
                : ""
            }

            <span class="post-date">
                ${escapeHTML(formatDate(post.created_at))}
            </span>

            <span class="post-decoration">✿</span>
        </article>
    `).join("");
}

// LOAD ALL POSTS

async function loadPosts() {
    postsContainer.innerHTML = `
        <p class="loading">Gathering little thoughts... ♡</p>
    `;

    const { data, error } = await supabaseClient
        .from("freedom_wall")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);

        postsContainer.innerHTML = `
            <p class="error">Could not load posts. Please try again.</p>
        `;
        return;
    }

    displayPosts(data);
}

// SEARCH POSTS

async function searchPosts() {
    const keyword = searchInput.value.trim();

    if (!keyword) {
        await loadPosts();
        return;
    }

    postsContainer.innerHTML = `
        <p class="loading">Searching posts... ♡</p>
    `;

    const { data, error } = await supabaseClient
        .from("freedom_wall")
        .select("*")
        .ilike("message", `%${keyword}%`)
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);

        postsContainer.innerHTML = `
            <p class="error">Search failed. Please try again.</p>
        `;
        return;
    }

    displayPosts(data);
}

// SEARCH WITH ENTER KEY

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchPosts();
    }
});

// INITIALIZE WEBSITE

loadPosts();

console.log("Burger Queens Freedom Wall is ready! ♡");
