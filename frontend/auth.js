function isLoggedIn() {
    return localStorage.getItem("isLogin") === "1";
}

function requireLogin(redirect) {
    if (!isLoggedIn()) {
        const from = encodeURIComponent(redirect || "profile.html");
        location.href = "phone_login.html?from=" + from;
        return false;
    }
    return true;
}

function goProfile() {
    if (!isLoggedIn()) {
        const from = encodeURIComponent("profile.html");
        location.href = "phone_login.html?from=" + from;
    }
}
