// ============================================================
// ADMIN AUTH — Google sign-in + server-side admin check.
// The server (adab_admins table, via an RPC that raises NOT_ADMIN)
// decides who is an admin. There is no password in this code.
// Note: this only gates the UI of a static page. Anything that writes
// shared data must still be checked on the server.
// Needs assets/js/auth.js loaded first.
// ============================================================

const AdminAuth = {
  async isAdmin() {
    try {
      await AdabAuth.rpc("adab_list_pending_bazms", {});
      this.lastError = "";
      return true;
    } catch (e) {
      this.lastError = (e && e.message) || "UNKNOWN";
      return false;
    }
  },
  logout() {
    AdabAuth.logout();
    location.reload();
  },

  // Shows the Google button in `buttonId`; calls onAdmin() once, only for admins.
  gate(buttonId, messageId, onAdmin) {
    const msg = document.getElementById(messageId);
    let opened = false;

    const check = async () => {
      if (opened || !AdabAuth.isLoggedIn()) return;
      msg.textContent = "Check ho raha hai...";
      if (await this.isAdmin()) {
        if (opened) return;
        opened = true;
        msg.textContent = "";
        onAdmin();
        return;
      }
      const user = AdabAuth.currentUser();
      msg.textContent = ((user && user.email) || "Ye account") + ": admin access nahi mila (" + this.lastError + "). ";
      const retry = document.createElement("a");
      retry.href = "#";
      retry.textContent = "Doosre account se koshish karein";
      retry.onclick = (e) => { e.preventDefault(); this.logout(); };
      msg.appendChild(retry);
    };

    initGoogleSignIn(buttonId, check, () => { msg.textContent = "Sign-in mein masla hua, dobara koshish karein."; });
    check();
  },
};
