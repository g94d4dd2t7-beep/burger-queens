 // ==========================================
 // BURGER QUEENS - FREEDOM WALL
 // ==========================================

const SUPABASE_URL = "https://illpkivtycpwpgwjmpxd.supabase.co";

const SUPABASE_KEY = "sb_publishable_BAAHvw1QzACvmaFm9YrP-w_EftJLAf5";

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

// ESCAPE HTML FOR SAFE DISPLAY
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
        const isNickname = option.checked && option.value === "nickname";

        if (option.checked) {
            nicknameInput.style.display = isNickname ? "block" : "none";
        }
    });
});

// CHARACTER COUNTER
messageInput.addEventListener("input", () => {
    charCount.textContent = messageInput.value.length;
});

// CREATE POST
async function createPost() {
    const message = messageInput.value.trim();

    const selectedType = document.querySelector(
        'input[name="postType"]:checked'
    ).value;

    const nickname = selectedType === "nickname"
        ? nicknameInput.value.trim()
        : "Anonymous";

    if (!message) {
        alert("Please write something first! ♡");
        return;
    }

    if (selectedType === "nickname" && !nickname) {
        alert("Please enter your nickname! ♡");
        return;
    }

    postButton.disabled = true;
    postButton.textContent = "POSTING... ♡";

    const { error } = await supabaseClient
        .from("freedom_wall")
        .insert([{
            nickname: nickname,
            message: message
        }]);

    if (error) {
        console.error(error);
        alert("Something went wrong while posting. Please try again!");
    } else {
        messageInput.value = "";
        nicknameInput.value = "";
        charCount.textContent = "0";
        searchInput.value = "";

        alert("Your post has been shared! ♡");

        await loadPosts();
    }

    postButton.disabled = false;
    postButton.textContent = "POST TO FREEDOM WALL ♡";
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
            <p class="post-message">${escapeHTML(post.message)}</p>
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
