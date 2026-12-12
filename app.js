// ==========================================
// BURGER QUEENS - SUPABASE CONNECTION
// ==========================================

const SUPABASE_URL = "https://illpkivtycpwpgwjmpxd.supabase.co";

const SUPABASE_KEY = "sb_publishable_BAAHvw1QzACvmaFm9YrP-w_EftJLAf5";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// LOAD FREEDOM WALL POSTS
async function loadPosts() {
    const { data, error } = await supabaseClient
        .from("freedom_wall")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Could not load posts:", error.message);
        return;
    }

    console.log("Freedom Wall posts:", data);
}

// INITIALIZE
loadPosts();
