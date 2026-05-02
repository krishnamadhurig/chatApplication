const BASE_URL = "http://localhost:3000/api";

// SIGNUP
async function signup() {
  const res = await fetch(BASE_URL + "/signup", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      password: document.getElementById("password").value
    })
  });

  const data = await res.json();
  alert(data.message || data.error);

  if (data.message === "Signup successful") {
    window.location.href = "login.html";
  }
}

// LOGIN
async function login() {
  const res = await fetch(BASE_URL + "/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPassword").value
    })
  });

  const data = await res.json();

  if (data.token) {
    // Save token
    localStorage.setItem("token", data.token);

    alert("Login successful");

    // Redirect to chat page
    window.location.href = "chat.html";
  } else {
    alert(data.message);
  }
}