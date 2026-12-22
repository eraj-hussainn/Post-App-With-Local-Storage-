// posts ko localStorage se lo (agar nahi hain to khali list)
let posts = JSON.parse(localStorage.getItem("posts")) || [];

let editIndex = -1;   // -1 matlab koi post edit nahi ho rahi
let currentImg = "";  // chuni hui image yahan rehti hai

// ---------- save ----------
function saveData() {
  try {
    localStorage.setItem("posts", JSON.stringify(posts));
  } catch (e) {
    Swal.fire({
      icon: "error",
      title: "Storage full",
      text: "Delete some posts or use smaller images."
    });
  }
}

// text ko safe banao (taake < > likhne se page na toote)
function safe(text) {
  let div = document.createElement("div");
  div.innerText = text;
  return div.innerHTML;
}

// ---------- image chunna ----------
function chooseImage(event) {
  let file = event.target.files[0];
  if (!file) return;

  let reader = new FileReader();
  reader.onload = function () {
    let img = new Image();
    img.onload = function () {
      // image ko chhota karo, warna localStorage jaldi bhar jata hai
      let scale = Math.min(1, 600 / img.width);
      let canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

      currentImg = canvas.toDataURL("image/jpeg", 0.7);

      let preview = document.getElementById("preview");
      preview.src = currentImg;
      preview.classList.remove("d-none");
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

// ---------- stories (latest posts ki images) ----------
function showStories() {
  let html = `
    <div class="story" onclick="document.getElementById('imgInput').click()">
      <div class="story-ring add">+</div>
      <span>You</span>
    </div>`;

  let count = 0;
  for (let i = posts.length - 1; i >= 0 && count < 5; i--) {
    if (posts[i].img) {
      html += `
        <div class="story">
          <div class="story-ring">
            <div class="story-img" style="background-image:url(${posts[i].img})"></div>
          </div>
          <span>${safe(posts[i].title)}</span>
        </div>`;
      count++;
    }
  }
  document.getElementById("stories").innerHTML = html;
}

// ---------- posts dikhana ----------
function showPosts() {
  let html = "";

  if (posts.length == 0) {
    html = '<p class="text-center text-muted">No posts yet. Write your first one above.</p>';
  }

  for (let i = posts.length - 1; i >= 0; i--) {
    let p = posts[i];

    let imgHtml = "";
    if (p.img) {
      imgHtml = `<img src="${p.img}" class="post-img" alt="post image">`;
    }

    let heartClass = p.liked ? "heart on" : "heart";
    let likeText = p.liked ? "You liked" : "Like";

    html += `
      <div class="post">
        <div class="post-head">
          <div class="avatar">Y</div>
          <strong class="me-auto">you</strong>
          <button class="btn btn-sm btn-light" onclick="editPost(${i})">Edit</button>
          <button class="btn btn-sm btn-light text-danger" onclick="deletePost(${i})">Delete</button>
        </div>
        ${imgHtml}
        <p class="caption">${safe(p.title)}</p>
        <p class="desc">${safe(p.desc)}</p>
        <div class="post-foot">
          <span>${p.date || ""}</span>
          <button class="like-btn" onclick="likePost(${i})">
            ${likeText} <span class="${heartClass}">&#9829;</span>
          </button>
        </div>
      </div>`;
  }

  document.getElementById("posts").innerHTML = html;
}

function showAll() {
  showStories();
  showPosts();
}

// ---------- form saaf karna ----------
function clearForm() {
  document.getElementById("title").value = "";
  document.getElementById("desc").value = "";
  document.getElementById("imgInput").value = "";
  document.getElementById("preview").classList.add("d-none");
  document.getElementById("saveBtn").innerText = "Post";
  currentImg = "";
  editIndex = -1;
}

// ---------- add ya update ----------
function addPost() {
  let title = document.getElementById("title").value.trim();
  let desc = document.getElementById("desc").value.trim();

  if (title == "" || desc == "") {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Title & description can't be empty"
    });
    return;
  }

  if (editIndex == -1) {
    // naya post
    posts.push({
      title: title,
      desc: desc,
      img: currentImg,
      liked: false,
      date: new Date().toLocaleDateString()
    });
  } else {
    // purana post update
    posts[editIndex].title = title;
    posts[editIndex].desc = desc;
    posts[editIndex].img = currentImg;
  }

  saveData();
  clearForm();
  showAll();
}

// ---------- edit ----------
function editPost(i) {
  document.getElementById("title").value = posts[i].title;
  document.getElementById("desc").value = posts[i].desc;

  currentImg = posts[i].img;
  let preview = document.getElementById("preview");
  if (currentImg) {
    preview.src = currentImg;
    preview.classList.remove("d-none");
  } else {
    preview.classList.add("d-none");
  }

  editIndex = i;
  document.getElementById("saveBtn").innerText = "Update";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- delete ----------
function deletePost(i) {
  posts.splice(i, 1);
  saveData();
  clearForm();
  showAll();
}

// ---------- like ----------
function likePost(i) {
  posts[i].liked = !posts[i].liked;
  saveData();
  showPosts();
}

// page khulte hi purani posts dikhao
showAll();
