// ============================================================
//  SkillSwap · Firebase Integration (ES Module)
//  Single Firestore Collection: "posts"
//  Google Sign-In Auth + Post CRUD
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  collection,
  addDoc,
  deleteDoc,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ── Firebase Config (untouched) ──────────────────────────────
const firebaseConfig = {
  apiKey:            "AIzaSyBtPN3voIvWllA-v5ATFc7B9GsSMcTanQ0",
  authDomain:        "skillbridge-campus-204d6.firebaseapp.com",
  projectId:         "skillbridge-campus-204d6",
  storageBucket:     "skillbridge-campus-204d6.firebasestorage.app",
  messagingSenderId: "706576569574",
  appId:             "1:706576569574:web:4b9fc16c32cc33a3cdd727"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

// ── Optional EmailJS Configuration ───────────────────────────
// If you want guaranteed inbox delivery from your own email service,
// create a free account at https://www.emailjs.com and insert keys here:
window.EMAILJS_CONFIG = {
  serviceId:  "YOUR_SERVICE_ID",
  templateId: "YOUR_TEMPLATE_ID",
  publicKey:  "YOUR_PUBLIC_KEY"
};

// Global state
window.currentAuthUser = null;
window.SkillSwapPosts = [];

// ── Auth State Observer ───────────────────────────────────────
onAuthStateChanged(auth, (user) => {
  window.currentAuthUser = user || null;

  const signInBtn    = document.getElementById("btn-google-signin");
  const userControls = document.getElementById("auth-user-controls");
  const avatarImg    = document.getElementById("nav-user-avatar");

  if (user) {
    // Logged-in state
    if (signInBtn)    signInBtn.style.display    = "none";
    if (userControls) userControls.style.display = "flex";
    if (avatarImg) {
      avatarImg.src   = user.photoURL || "https://i.pravatar.cc/150?u=default";
      avatarImg.title = user.displayName || "My Profile";
    }
  } else {
    // Signed-out state
    if (signInBtn)    signInBtn.style.display    = "flex";
    if (userControls) userControls.style.display = "none";
  }

  // Refresh UI so post cards reflect current user's ownership
  if (window.refreshSkillSwapUI) {
    window.refreshSkillSwapUI();
  }
});

// ── Sign In / Sign Out ────────────────────────────────────────
window.fbSignIn = async function () {
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  } catch (err) {
    console.error("Sign-in error:", err);
    if (window.showToast) window.showToast("Sign-in failed. Please try again.");
  }
};

window.fbSignOut = async function () {
  try {
    await signOut(auth);
    if (window.showToast) window.showToast("Signed out successfully.");
  } catch (err) {
    console.error("Sign-out error:", err);
  }
};

// ── Load All Posts from Firestore ─────────────────────────────
window.fbLoadPosts = async function () {
  try {
    const snap = await getDocs(collection(db, "posts"));
    const posts = [];
    snap.forEach((d) => {
      posts.push({ id: d.id, ...d.data() });
    });

    // Sort by createdAt descending (newest first)
    posts.sort((a, b) => {
      const tA = a.createdAt?.seconds || (a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0);
      const tB = b.createdAt?.seconds || (b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0);
      return tB - tA;
    });

    window.SkillSwapPosts = posts;

    if (window.refreshSkillSwapUI) {
      window.refreshSkillSwapUI();
    }
  } catch (err) {
    console.error("Error loading posts from Firestore:", err);
  }
};

// ── Create a Skill Exchange Post ──────────────────────────────
window.fbCreatePost = async function (event) {
  if (event) event.preventDefault();

  const user = auth.currentUser;
  if (!user) {
    if (window.showToast) window.showToast("Please sign in with Google to create a post.");
    if (window.fbSignIn) window.fbSignIn();
    return;
  }

  const role = document.getElementById("post-role")?.value.trim() || "";
  const category = document.getElementById("post-category")?.value || "Tech";
  const level = document.getElementById("post-level")?.value || "Intermediate";
  const teachSkillsRaw = document.getElementById("post-teach-skills")?.value || "";
  const learnSkillsRaw = document.getElementById("post-learn-skills")?.value || "";
  const availabilityType = document.getElementById("post-avail")?.value || "Any Time";

  if (!role || !teachSkillsRaw || !learnSkillsRaw) {
    if (window.showToast) window.showToast("Please fill in all fields.");
    return;
  }

  const teachSkills = teachSkillsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => ({ name, level, category }));

  const learnSkills = learnSkillsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => ({ name, category }));

  try {
    await addDoc(collection(db, "posts"), {
      uid: user.uid,
      name: user.displayName || "Campus Student",
      email: user.email || "",
      avatar: user.photoURL || "https://i.pravatar.cc/150?u=default",
      role,
      category,
      level,
      teachSkills,
      learnSkills,
      availabilityType,
      createdAt: serverTimestamp()
    });

    if (window.closeModal) window.closeModal("modal-create-post");
    const form = document.getElementById("form-create-post");
    if (form) form.reset();

    if (window.showToast) window.showToast("Skill post published!");
    await window.fbLoadPosts();
  } catch (err) {
    console.error("Create post error:", err);
    if (window.showToast) window.showToast("Error creating post. Try again.");
  }
};

// ── Delete a Skill Exchange Post ──────────────────────────────
window.fbDeletePost = async function (postId, skipConfirm = false) {
  const user = auth.currentUser;
  if (!user) {
    if (window.showToast) window.showToast("Please sign in first.");
    return;
  }

  if (!skipConfirm && !confirm("Are you sure you want to delete this skill post?")) {
    return;
  }

  try {
    await deleteDoc(doc(db, "posts", postId));
    if (window.showToast) window.showToast("Post deleted");
    await window.fbLoadPosts();
  } catch (err) {
    console.error("Delete error:", err);
    if (window.showToast) window.showToast("Error deleting post.");
  }
};

// ── Send Exchange Request (Firestore Record + Background Email) ──
window.fbSendRequest = async function (targetStudent, wantSkill, offerSkill, proposedTime, message) {
  const user = auth.currentUser;
  if (!user) return;

  const requesterName  = user.displayName || "A Student";
  const requesterEmail = user.email || "";
  const targetEmail    = targetStudent.email || "";

  // 1. Record the request in Firestore 'exchangeRequests'
  try {
    await addDoc(collection(db, "exchangeRequests"), {
      fromUid:       user.uid,
      fromName:      requesterName,
      fromEmail:     requesterEmail,
      fromPhotoURL:  user.photoURL || "",
      toStudentId:   targetStudent.id,
      toStudentName: targetStudent.name,
      toEmail:       targetEmail,
      wantSkill,
      offerSkill,
      proposedTime,
      message,
      status:        "pending",
      createdAt:     serverTimestamp()
    });
    console.log("Exchange request saved to Firestore.");
  } catch (err) {
    console.warn("Could not save to exchangeRequests collection:", err);
  }

  // 2. Dispatch email behind the scenes to targetStudent.email
  if (targetEmail) {
    const subject = `SkillSwap: ${requesterName} wants to exchange skills with you!`;

    // A) If EmailJS is configured, send directly via EmailJS
    if (
      window.emailjs &&
      window.EMAILJS_CONFIG &&
      window.EMAILJS_CONFIG.publicKey &&
      window.EMAILJS_CONFIG.publicKey !== "YOUR_PUBLIC_KEY"
    ) {
      try {
        await window.emailjs.send(
          window.EMAILJS_CONFIG.serviceId,
          window.EMAILJS_CONFIG.templateId,
          {
            to_name:       targetStudent.name,
            to_email:      targetEmail,
            from_name:     requesterName,
            from_email:    requesterEmail,
            want_skill:    wantSkill,
            offer_skill:   offerSkill,
            proposed_time: proposedTime || "Flexible",
            message:       message || "I'd love to exchange skills!"
          },
          window.EMAILJS_CONFIG.publicKey
        );
        console.log("Email sent via EmailJS.");
        return;
      } catch (err) {
        console.warn("EmailJS attempt failed, falling back to background dispatch:", err);
      }
    }

    // B) Background FormSubmit dispatch (zero-auth direct mail delivery)
    try {
      fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: subject,
          "Requester": `${requesterName} (${requesterEmail})`,
          "Skill Desired": wantSkill,
          "Skill Offered": offerSkill,
          "Proposed Time": proposedTime || "Flexible",
          "Message": message || "I would love to exchange skills!",
          _replyto: requesterEmail,
          _template: "table",
          _captcha: "false"
        })
      })
      .then(r => r.json())
      .then(d => console.log("Background email response:", d))
      .catch(e => console.warn("Background email warning:", e));
    } catch (e) {
      console.warn("Email dispatch error:", e);
    }
  }
};

// ── Send Contact Form Message (Firestore + Background Email) ──
window.fbSendContactMessage = async function (name, email, subject, message) {
  const receiverEmail = "wwwkldulaksha@gmail.com";

  // 1. Record message in Firestore 'contactMessages' collection
  try {
    await addDoc(collection(db, "contactMessages"), {
      name,
      email,
      subject,
      message,
      toEmail: receiverEmail,
      createdAt: serverTimestamp()
    });
    console.log("Contact message saved to Firestore.");
  } catch (err) {
    console.warn("Could not save to contactMessages collection:", err);
  }

  // 2. Dispatch email behind the scenes to wwwkldulaksha@gmail.com
  const emailSubject = `[SkillSwap Contact] ${subject || "New Inquiry from " + name}`;

  // A) If EmailJS is configured, send directly via EmailJS
  if (
    window.emailjs &&
    window.EMAILJS_CONFIG &&
    window.EMAILJS_CONFIG.publicKey &&
    window.EMAILJS_CONFIG.publicKey !== "YOUR_PUBLIC_KEY"
  ) {
    try {
      await window.emailjs.send(
        window.EMAILJS_CONFIG.serviceId,
        window.EMAILJS_CONFIG.templateId,
        {
          to_name: "Dulaksha Bandara",
          to_email: receiverEmail,
          from_name: name,
          from_email: email,
          subject: subject,
          message: message
        },
        window.EMAILJS_CONFIG.publicKey
      );
      console.log("Contact message sent via EmailJS.");
      return;
    } catch (err) {
      console.warn("EmailJS contact attempt warning:", err);
    }
  }

  // B) Background FormSubmit dispatch directly to wwwkldulaksha@gmail.com
  try {
    fetch(`https://formsubmit.co/ajax/${encodeURIComponent(receiverEmail)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: emailSubject,
        "Sender Name": name,
        "Sender Email": email,
        "Subject": subject,
        "Message": message,
        _replyto: email,
        _template: "table",
        _captcha: "false"
      })
    })
    .then(r => r.json())
    .then(d => console.log("Background contact email sent:", d))
    .catch(e => console.warn("Background contact dispatch warning:", e));
  } catch (e) {
    console.warn("Contact dispatch error:", e);
  }
};

// ── Initial Data Fetch ────────────────────────────────────────
window.fbLoadPosts();
