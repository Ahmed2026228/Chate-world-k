// 1. إعدادات Firebase الخاصة بمشروعك
const firebaseConfig = {
    apiKey: "AIzaSyCdbWMIuRe55e4EJU6kITYG1yqCUHdple0",
    authDomain: "kingchat-7bef7.firebaseapp.com",
    projectId: "kingchat-7bef7",
    storageBucket: "kingchat-7bef7.firebasestorage.app",
    messagingSenderId: "357324376075",
    appId: "1:357324376075:web:843f390b0622371dc91f0e",
    databaseURL: "https://kingchat-7bef7-default-rtdb.firebaseio.com/"
};

// تشغيل Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

let isKing = false;
let myID = "";
let myName = "";
let isMuted = false;

// دخول النظام
function handleAuth() {
    myID = document.getElementById('user-id').value.trim();
    myName = document.getElementById('user-name').value.trim();
    
    if (myID && myName) {
        // فحص الحظر بالـ ID
        db.ref("banned/" + myID).once("value", (snap) => {
            if (snap.val()) {
                alert("أنت مطرود من هذا الشات يا بطل!");
            } else {
                document.getElementById('auth-screen').style.display = 'none';
                document.getElementById('chat-screen').style.display = 'flex';
                document.getElementById('display-name').innerText = myName;
                listenForMute(); 
            }
        });
    } else {
        alert("اكمل البيانات يا ملك");
    }
}

// تفعيل الملك
function activateKing() {
    let code = prompt("ادخل رمز الصلاحية الملكي:");
    if (code === "642010") {
        isKing = true;
        alert("أهلاً بك يا ملك! تم تفعيل الرؤية الشاملة ولوحة التحكم.");
        document.getElementById('admin-menu-btn').style.display = 'block';
        // تحديث عرض الرسايل لو كنت دخلت كـ user في الأول
    } else {
        alert("الرمز خاطئ! لا تحاول خداع الملك.");
    }
}

// إرسال رسالة
function sendMsg() {
    if (isMuted) return alert("أنت مكتوم حالياً!");
    let text = document.getElementById('msg-input').value;
    if (!text.trim()) return;

    db.ref("messages").push().set({
        uName: myName,
        uID: myID,
        msg: text,
        role: isKing ? "king" : "user",
        time: Date.now()
    });
    document.getElementById('msg-input').value = "";
}

// استقبال الرسائل (هنا التعديل عشان تشوف الـ ID)
db.ref("messages").limitToLast(50).on("child_added", (snapshot) => {
    let data = snapshot.val();
    const chatBox = document.getElementById('chat-box');
    const msgDiv = document.createElement('div');
    
    // لو أنت ملك، هيظهرلك ID كل الناس
    let idLabel = isKing ? `<span class="user-id-tag">[ID: ${data.uID}]</span> ` : "";
    
    msgDiv.className = data.role === "king" ? "message king-msg" : "message";
    msgDiv.innerHTML = `<div>${idLabel}<strong>${data.uName}</strong></div><div>${data.msg}</div>`;
    
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
});

// وظائف لوحة الملك (البحث بالاسم)
function toggleAdminPanel() {
    document.getElementById('admin-panel').classList.toggle('open');
}

// دالة مساعدة للبحث عن الـ ID بواسطة الاسم
function findIdByName(name, callback) {
    db.ref("messages").limitToLast(100).once("value", (snapshot) => {
        let foundID = null;
        snapshot.forEach((child) => {
            if (child.val().uName === name) {
                foundID = child.val().uID;
            }
        });
        callback(foundID);
    });
}

function kickUser() {
    let targetName = document.getElementById('target-id').value.trim();
    if (targetName) {
        findIdByName(targetName, (tid) => {
            if (tid) {
                db.ref("banned/" + tid).set(true);
                alert(`تم طرد المستخدم: ${targetName} (ID: ${tid})`);
            } else {
                alert("الاسم ده مش ظاهر قدامي في آخر 100 رسالة!");
            }
        });
    }
}

function muteUser() {
    let targetName = document.getElementById('target-id').value.trim();
    if (targetName) {
        findIdByName(targetName, (tid) => {
            if (tid) {
                db.ref("muted/" + tid).once("value", (snap) => {
                    let status = snap.val() ? null : true;
                    db.ref("muted/" + tid).set(status);
                    alert(status ? `تم كتم ${targetName}` : `تم فك كتم ${targetName}`);
                });
            } else {
                alert("الاسم غير موجود!");
            }
        });
    }
}

function clearChat() {
    if (confirm("هل أنت متأكد من مسح تاريخ الشات بالكامل؟")) {
        db.ref("messages").remove();
    }
}

function listenForMute() {
    db.ref("muted/" + myID).on("value", (snap) => {
        isMuted = snap.val() ? true : false;
    });
}
