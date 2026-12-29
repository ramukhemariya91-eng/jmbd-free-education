const VIDEO_DB = "jmbd-free-education";
const VIDEO_STORE = "downloads";
const PROGRESS_KEY = "jmbd-demo-progress";

const toast = document.querySelector("#toast");
let toastTimer;
let currentVideoUrl;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function navigateTo(page) {
  const section = document.querySelector(`#page-${page}`);
  if (!section) return;
  document.querySelectorAll(".page-section").forEach((item) => item.classList.remove("active"));
  section.classList.add("active");
  document.querySelectorAll("[data-page]").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function recordLessonActivity(lesson) {
  try {
    const activity = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]");
    activity.push({ lesson, openedAt: new Date().toISOString() });
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(activity));
    document.querySelector("#activity-summary").textContent =
      `${activity.length} lesson activity entries इस device पर सेव हैं। Location और chat सेव नहीं होते।`;
  } catch {
    showToast("Lesson activity इस device पर सेव नहीं हो पाई।");
  }
}

function refreshActivitySummary() {
  try {
    const activity = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]");
    document.querySelector("#activity-summary").textContent =
      `${activity.length} lesson activity entries इस device पर सेव हैं। Location और chat सेव नहीं होते।`;
  } catch {
    document.querySelector("#activity-summary").textContent =
      "Demo activity पढ़ी नहीं जा सकी। Location और chat सेव नहीं होते।";
  }
}

document.querySelectorAll("[data-page]").forEach((button) => {
  button.addEventListener("click", () => navigateTo(button.dataset.page));
});
refreshActivitySummary();

document.querySelector("#notification-button").addEventListener("click", () => {
  showToast("अभी कोई नई सूचना नहीं है।");
});

const noteDialog = document.querySelector("#note-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogAction = document.querySelector("#dialog-action");
const notePreviews = {
  "द्विघात समीकरण — quick revision": [
    "मानक रूप: ax² + bx + c = 0, जहाँ a ≠ 0।",
    "D = b² − 4ac से मूलों की प्रकृति पता चलती है।",
    "उदाहरण: x² − 5x + 6 = (x − 2)(x − 3), इसलिए x = 2 या x = 3।",
  ],
  "Tenses और sentence basics": [
    "Present Simple: Subject + V1; जैसे — She studies every day.",
    "Past Simple: Subject + V2; जैसे — She studied yesterday.",
    "Future Simple: Subject + will + V1; जैसे — She will study tomorrow.",
  ],
};

document.querySelectorAll(".note-open").forEach((button) => {
  button.addEventListener("click", () => {
    const title = button.dataset.title;
    const price = button.dataset.price;
    const previewItems = notePreviews[title] || [
      "मुख्य अवधारणाओं का आसान सारांश",
      "Solved examples और परीक्षा के लिए उपयोगी सवाल",
      "तेज़ revision के लिए महत्वपूर्ण बिंदु",
    ];
    dialogTitle.textContent = title;
    document.querySelector("#dialog-description").textContent =
      price === "मुफ़्त" ? "मुफ़्त sample revision note" : `इस note की सूची कीमत ${price} है।`;
    document.querySelector(".dialog-preview ul").replaceChildren(
      ...previewItems.map((item) => {
        const bullet = document.createElement("li");
        bullet.textContent = item;
        return bullet;
      }),
    );
    dialogAction.textContent = price === "मुफ़्त" ? "समझ गया" : `${price} में खरीदें`;
    dialogAction.onclick = () => {
      noteDialog.close();
      if (price !== "मुफ़्त") {
        showToast("खरीद अभी उपलब्ध नहीं है: सुरक्षित payment gateway और असली content जोड़ना बाकी है।");
      }
    };
    noteDialog.showModal();
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => noteDialog.close());
noteDialog.addEventListener("click", (event) => {
  if (event.target === noteDialog) noteDialog.close();
});

document.querySelectorAll(".filter-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach((item) => item.classList.remove("selected"));
    chip.classList.add("selected");
    const filter = chip.textContent.trim();
    document.querySelectorAll(".note-card").forEach((card) => {
      const free = card.dataset.price === "free";
      card.hidden = filter === "मुफ़्त" ? !free : filter === "₹50–₹99" ? free : false;
    });
  });
});

function openVideoDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(VIDEO_DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(VIDEO_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveVideo(blob) {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(VIDEO_STORE, "readwrite");
    transaction.objectStore(VIDEO_STORE).put(blob, "sample-lesson");
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function getSavedVideo() {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(VIDEO_STORE, "readonly").objectStore(VIDEO_STORE).get("sample-lesson");
    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

function createSampleVideo() {
  const canvas = document.createElement("canvas");
  if (!canvas.captureStream || !window.MediaRecorder) {
    throw new Error("This browser cannot create a local video.");
  }
  canvas.width = 640;
  canvas.height = 360;
  const context = canvas.getContext("2d");
  const stream = canvas.captureStream(12);
  const mimeType = ["video/webm;codecs=vp8", "video/webm"]
    .find((type) => MediaRecorder.isTypeSupported(type));
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [];
  let startedAt;

  function drawFrame() {
    const elapsed = (Date.now() - startedAt) / 1000;
    const step = Math.min(2, Math.floor(elapsed / 1.65));
    const background = context.createLinearGradient(0, 0, 640, 360);
    background.addColorStop(0, "#252045");
    background.addColorStop(1, "#5141c7");
    context.fillStyle = background;
    context.fillRect(0, 0, 640, 360);
    context.fillStyle = "#b8b0ff";
    context.font = "600 18px sans-serif";
    context.fillText("JMBD FREE EDUCATION  ·  गणित", 42, 55);
    context.fillStyle = "#ffffff";
    context.font = "700 32px sans-serif";
    context.textAlign = "center";
    context.fillText(
      ["द्विघात समीकरण", "दो अंक खोजें", "उत्तर जाँचें"][step],
      320,
      145,
    );
    context.font = "600 25px sans-serif";
    context.fillText(
      ["x² − 5x + 6 = 0", "2 × 3 = 6  ·  2 + 3 = 5", "(x − 2)(x − 3) = 0"][step],
      320,
      212,
    );
    context.fillStyle = "#d8d3ff";
    context.font = "500 17px sans-serif";
    context.fillText(["इसे factors में लिखें", "product 6 और sum 5", "इसलिए x = 2 या x = 3"][step], 320, 266);
    context.textAlign = "start";
  }

  return new Promise((resolve, reject) => {
    let drawTimer;
    let stopTimer;
    const cleanup = () => {
      clearInterval(drawTimer);
      clearTimeout(stopTimer);
      stream.getTracks().forEach((track) => track.stop());
    };
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = () => {
      cleanup();
      reject(new Error("Local video recording failed."));
    };
    recorder.onstop = () => {
      cleanup();
      if (!chunks.length) {
        reject(new Error("Local video recording returned no data."));
        return;
      }
      resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
    };
    startedAt = Date.now();
    drawFrame();
    drawTimer = setInterval(drawFrame, 100);
    recorder.start();
    stopTimer = setTimeout(() => recorder.stop(), 5000);
  });
}

async function useVideoSource() {
  const video = document.querySelector("#lesson-video");
  const saved = await getSavedVideo();
  const source = URL.createObjectURL(saved || await createSampleVideo());
  if (currentVideoUrl?.startsWith("blob:")) URL.revokeObjectURL(currentVideoUrl);
  currentVideoUrl = source;
  video.src = source;
  video.hidden = false;
  video.scrollIntoView({ behavior: "smooth", block: "center" });
  await video.play();
}

document.querySelector("#play-video").addEventListener("click", async () => {
  recordLessonActivity("द्विघात समीकरण को समझें");
  try {
    await useVideoSource();
  } catch {
    showToast("वीडियो नहीं चल पाया। इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।");
  }
});

document.querySelector("#download-video").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const status = document.querySelector("#download-status");
  button.disabled = true;
  status.textContent = "sample video बन रहा है…";
  try {
    await saveVideo(await createSampleVideo());
    status.textContent = "इस device पर सेव हो गया";
    showToast("वीडियो इस browser में ऑफलाइन देखने के लिए सेव है।");
  } catch {
    status.textContent = "डाउनलोड नहीं हो पाया";
    showToast("वीडियो सेव नहीं हुआ। कनेक्शन या browser storage की जाँच करें।");
  } finally {
    button.disabled = false;
  }
});

document.querySelectorAll(".lesson-row").forEach((row) => {
  row.addEventListener("click", async () => {
    recordLessonActivity(row.dataset.title);
    navigateTo("videos");
    try {
      await useVideoSource();
    } catch {
      showToast("वीडियो नहीं चल पाया। इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।");
    }
  });
});

function appendMessage(text, kind) {
  const container = document.querySelector("#chat-messages");
  const message = document.createElement("div");
  message.className = `message ${kind}`;
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  const time = document.createElement("small");
  time.textContent = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
  message.append(paragraph, time);
  container.append(message);
  container.scrollTop = container.scrollHeight;
}

document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#chat-input");
  const message = input.value.trim();
  if (!message) return;
  appendMessage(message, "sent");
  input.value = "";
  showToast("यह demo message केवल खुले session में दिखता है; शिक्षक को नहीं भेजा गया।");
});

document.querySelector("#register-button").addEventListener("click", () => {
  showToast("मोबाइल OTP और email registration के लिए authentication provider/backend जोड़ना होगा।");
});

document.querySelector("#location-button").addEventListener("click", () => {
  const status = document.querySelector("#location-status");
  if (!navigator.geolocation) {
    status.textContent = "इस browser में location सुविधा उपलब्ध नहीं है।";
    return;
  }
  status.textContent = "आपकी अनुमति का इंतज़ार है…";
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      status.textContent = `आपकी अनुमति से मिली location: ${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)} — सेव नहीं की गई।`;
    },
    (error) => {
      status.textContent = error.code === error.PERMISSION_DENIED
        ? "Location की अनुमति नहीं मिली; कोई location access या सेव नहीं की गई।"
        : "Location उपलब्ध नहीं है; कोई location सेव नहीं की गई।";
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
  );
});

document.querySelector("#clear-progress").addEventListener("click", () => {
  if (!window.confirm("इस browser का demo chat और पढ़ाई data मिटाएँ?")) return;
  localStorage.removeItem(PROGRESS_KEY);
  refreshActivitySummary();
  showToast("इस browser का demo data साफ़ कर दिया गया।");
});

document.querySelector("#search-input").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const query = event.currentTarget.value.trim().toLocaleLowerCase("hi");
  if (!query) return;
  navigateTo("notes");
  const matches = [...document.querySelectorAll(".note-card")].filter((card) =>
    card.textContent.toLocaleLowerCase("hi").includes(query),
  );
  document.querySelectorAll(".note-card").forEach((card) => {
    card.hidden = !matches.includes(card);
  });
  showToast(matches.length ? `${matches.length} नोट्स मिले।` : "इस खोज से कोई नोट नहीं मिला।");
});

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      showToast("ऑफलाइन app shell setup नहीं हो पाया।");
    });
  });
}
