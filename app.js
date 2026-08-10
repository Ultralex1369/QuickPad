import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyChhRmfFMZGcrj1U5x3VcnHd9pRbZVB0QE",
    authDomain: "quickpad-74d8e.firebaseapp.com",
    projectId: "quickpad-74d8e",
    storageBucket: "quickpad-74d8e.firebasestorage.app",
    messagingSenderId: "706760888046",
    appId: "1:706760888046:web:dfdef01184a55bffe9edff"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const loginScreen = document.getElementById("loginScreen");
const padScreen = document.getElementById("padScreen");

const codeInput = document.getElementById("codeInput");
const enterBtn = document.getElementById("enterBtn");
const loginStatus = document.getElementById("loginStatus");

const textBox = document.getElementById("textBox");
const saveStatus = document.getElementById("saveStatus");

const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");

let currentCode = "";
let saveTimer;
let unsubscribeNote = null;

enterBtn.addEventListener("click", login);

async function login() {
    const code = codeInput.value;

    if (code.length !== 4) {
        loginStatus.textContent = "Enter exactly 4 digits.";
        return;
    }

    if (isNaN(code)) {
        loginStatus.textContent = "Enter exactly 4 digits.";
        return;
    }

    currentCode = code;
    loginStatus.textContent = "Loading...";

    try {
        const noteRef = doc(db, "notes", currentCode);
        const noteSnapshot = await getDoc(noteRef);

        if (noteSnapshot.exists()) {
            textBox.value = noteSnapshot.data().text || "";
        } else {
            textBox.value = "";

            await setDoc(noteRef, {
                text: "",
                updatedAt: Date.now()
            });
        }

        if (unsubscribeNote) {
    unsubscribeNote();
}

unsubscribeNote = onSnapshot(noteRef, (snapshot) => {
    if (snapshot.exists()) {
        const newText = snapshot.data().text || "";

        if (newText !== textBox.value) {
            textBox.value = newText;
        }
    }
});

        loginScreen.style.display = "none";
        padScreen.style.display = "block";
        saveStatus.textContent = "Saved";

    } catch (error) {
        console.error(error);
        loginStatus.textContent = "Firebase error. Check the console.";
    }
}

textBox.addEventListener("input", () => {
    saveStatus.textContent = "Saving...";

    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveText, 500);
});

async function saveText() {
    if (!currentCode) return;

    try {
        const noteRef = doc(db, "notes", currentCode);

        await setDoc(noteRef, {
            text: textBox.value,
            updatedAt: Date.now()
        });

        saveStatus.textContent = "Saved";

    } catch (error) {
        console.error(error);
        saveStatus.textContent = "Save failed";
    }
}

copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(textBox.value);

    copyBtn.textContent = "Copied!";

    setTimeout(() => {
        copyBtn.textContent = "Copy All";
    }, 1200);
});

clearBtn.addEventListener("click", () => {
    textBox.value = "";
    saveText();
});