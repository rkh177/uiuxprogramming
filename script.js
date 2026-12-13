const serviceName = "사내 Local AI 코딩";
let isSubscribed = false;
let submitCount = 0;

const subscribedForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("#email");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeMessage = document.querySelector("#subscribeMessage");

function makeSubscribeMessage(email, subscribed) {
  if (subscribed == true) {
    return (
      email +
      "로 신청이 완료되었습니다. 바이브 코딩 안내를 메일로 받을 수 있습니다."
    );
  }
  return "이메일을 입력한 뒤 신청해주세요";
}

function handleSubscibe(event) {
  event.preventDefault();

  const subscribeEmail = emailInput.value.trim();

  if (subscribeEmail === "") {
    subscribeMessage.textContent = "이메일을 입력한 뒤 신청해주세요.";
    emailInput.focus();
    return;
  }

  isSubscribed = true;
  submitCount += 1;

  subscribeMessage.textContent = makeSubscribeMessage(
    subscribeEmail,
    isSubscribed,
  );

  subscribeMessage.classList.add("is-success");

  subscribeButton.textContent = "신청 완료";
  subscribeButton.disabled = true;
}

subscribedForm.addEventListener("submit", handleSubscibe);

const themeButton = document.querySelector("#themeButton");
const userNameInput = document.querySelector("#userName");
const userNameCount = document.querySelector("#userNameCount");
const agreeCheck = document.querySelector("#agreeCheck");
const agreeMessage = document.querySelector("#agreeMessage");
const startButton = document.querySelector("#startButton");

const themeKey = "theme-v1";

function applyTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  themeButton.textContent = isDark
    ? "밝은 테마로 바꾸기"
    : "어두운 테마로 바꾸기";
}

function saveTheme(isDark) {
  try {
    localStorage.setItem(themeKey, isDark ? "dark" : "light");
  } catch (error) {
    // 저장소를 쓸 수 없어도 현재 화면의 테마는 바뀐 채로 둡니다.
  }
}

function handleThemeClick() {
  const isDark = !document.body.classList.contains("dark");
  applyTheme(isDark);
  saveTheme(isDark);
}

try {
  if (localStorage.getItem(themeKey) === "dark") {
    applyTheme(true);
  }
} catch (error) {
  // 저장된 테마를 읽지 못하면 기본(밝은) 테마로 시작합니다.
}

themeButton.addEventListener("click", handleThemeClick);

function handleUserNameInput() {
  const currentLength = userNameInput.value.length;
  userNameCount.textContent = currentLength + " / 10";
}

const userNameKey = "user-name-v1";

userNameInput.addEventListener("input", () => {
  handleUserNameInput();
  try { sessionStorage.setItem(userNameKey, userNameInput.value); }
  catch { /* 저장소를 쓸 수 없는 경우 */ }
});

try {
  const savedName = sessionStorage.getItem(userNameKey);
  if (savedName) {
    userNameInput.value = savedName.slice(0, userNameInput.maxLength > 0 ? userNameInput.maxLength : 10);
    handleUserNameInput();
  }
} catch { /* 저장소를 쓸 수 없는 경우 */ }

function handleAgreeChange() {
  const agreed = agreeCheck.checked;

  startButton.disabled = !agreed;
  agreeMessage.textContent = agreed
    ? "확인이 완료되었습니다. 서비스를 시작할 수 있습니다."
    : "동의 후 AI 리뷰 설정을 시작할 수 있습니다.";

  agreeMessage.classList.toggle("is-ready", agreed);
}

agreeCheck.addEventListener("change", handleAgreeChange);

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function resetTabsAndPanels() {
  tabs.forEach(function (tab) {
    tab.classList.remove("is-active");
    tab.setAttribute("aria-selected", "false");
  });

  panels.forEach(function (panel) {
    panel.classList.remove("is-active");
    panel.hidden = true;
  });
}

function activateTab(clickedTab) {
  const targetSelector = clickedTab.dataset.target;
  const targetPanel = document.querySelector(targetSelector);

  clickedTab.classList.add("is-active");
  clickedTab.setAttribute("aria-selected", "true");

  targetPanel.classList.add("is-active");
  targetPanel.hidden = false;
}

function handleTabClick(event) {
  resetTabsAndPanels();
  activateTab(event.currentTarget);
}

tabs.forEach(function (tab) {
  tab.addEventListener("click", handleTabClick);
});

const reviewFlow = document.querySelector("#review-flow");
const flowSteps = reviewFlow.querySelectorAll(".step");
const progressItems = reviewFlow.querySelectorAll(".progress_item");
const reviewForm = document.querySelector("#review-form");
const repoInput = document.querySelector("#repo-name");
const repoField = document.querySelector("#repo-field");
const repoHelp = document.querySelector("#repo-help");
const repoCount = document.querySelector("#repo-count");
const repoError = document.querySelector("#repo-error");
const repoNext = document.querySelector("#title-next");
const durationRange = document.querySelector("#duration-range");
const durationValue = document.querySelector("#duration-value");
const qnaOption = document.querySelector("#qna-option");
const qnaOptions = document.querySelector("#qna-options");
const qnaCountInputs = [...document.querySelectorAll('input[name="qna-count"]')];
const submitStatus = document.querySelector("#submit-status");
const forceSaveFailure = new URLSearchParams(location.search).has("save-error");
const optionPrev = document.querySelector("#option-prev");
const optionNext = document.querySelector("#option-next");
const summaryPrev = document.querySelector("#summary-prev");
const finishButton = document.querySelector("#finish-button");
const restartButton = document.querySelector("#restart-button");
const summaryTitle = document.querySelector("#summary-title");
const summaryDuration = document.querySelector("#summary-duration");
const summaryQna = document.querySelector("#summary-qna");
const durationValues = ["1", "3", "5"];

const formData = {
  repoName: "",
  commitCount: "3",
  hasFocus: false,
  focusCount: 2,
};

let currentReviewStep = 0;

const draftKey = "review-flow-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");

function getDraftValues() {
  return {
    repoName: repoInput.value,
    duration: durationRange.value,
    focus: qnaOption.checked,
    focusCount: document.querySelector('input[name="qna-count"]:checked')?.value,
    step: currentReviewStep,
  };
}

function hasDraftInput(draft) {
  return Boolean(draft.repoName || draft.duration !== "1" || draft.focus);
}

function saveDraft() {
  const draft = getDraftValues();
  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
    const msg = "작성 내용을 임시 보관했어요.";
    if (draftStatus.textContent !== msg) draftStatus.textContent = msg;
  } catch {
    draftStatus.textContent =
      "작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.";
  }
}

function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (!draft || typeof draft.repoName !== "string") return null;
    return draft;
  } catch {
    return null;
  }
}

function clearDraft() {
  try { sessionStorage.removeItem(draftKey); }
  catch { /* 저장소를 쓸 수 없는 경우 */ }
  draftDiscard.hidden = true;
  draftStatus.textContent = "";
}

function showStep(index) {
  currentReviewStep = index;
  flowSteps.forEach((step, i) => {
    step.hidden = i !== index;
  });
  progressItems.forEach((item, i) => {
    item.classList.toggle("is-active", i === index);
  });
  const heading = flowSteps[index]?.querySelector("h3");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    // 완료 화면은 결과 안내가 화면 밖에 남지 않도록 제목이 보이는 위치로 옮깁니다.
    if (index === 3) heading.scrollIntoView({ block: "center" });
  }
  if (index <= 2) saveDraft();
}

const reviewDialog = document.querySelector("#review-dialog");
const reviewCancel = document.querySelector("#recording-cancel");
const reviewConfirm = document.querySelector("#recording-confirm");

function revokeReviewAgreement() {
  agreeCheck.checked = false;
  reviewFlow.hidden = true;
  handleAgreeChange();
  agreeCheck.focus();
}

startButton.addEventListener("click", () => {
  if (!agreeCheck.checked) return;
  reviewDialog.showModal();
});
reviewCancel.addEventListener("click", () => {
  reviewDialog.close();
  revokeReviewAgreement();
});
reviewDialog.addEventListener("cancel", revokeReviewAgreement);
reviewConfirm.addEventListener("click", () => {
  if (!agreeCheck.checked) return;
  reviewDialog.close();
  reviewFlow.hidden = false;
  showStep(0);
  reviewFlow.scrollIntoView({ behavior: "smooth" });
  repoInput.focus();
});

function updateRepoExperience() {
  const length = repoInput.value.length;
  const enough = repoInput.value.trim().length >= 1;
  const invalid = repoInput.getAttribute("aria-invalid") === "true";

  repoCount.textContent = `${length} / 100자`;
  repoField.classList.toggle("is-valid", enough && !invalid);

  if (!invalid) {
    repoHelp.textContent = enough
      ? "입력 조건을 충족했습니다."
      : "리뷰할 파일 경로를 입력해 주세요.";
  }
}

function showRepoError(message) {
  repoInput.setAttribute("aria-invalid", "true");
  repoError.textContent = message;
  repoField.classList.remove("is-valid");
  repoField.classList.add("has-error");
  return false;
}

function clearRepoError() {
  repoInput.removeAttribute("aria-invalid");
  repoError.textContent = "";
  repoField.classList.remove("has-error");
  updateRepoExperience();
}

function validateRepo() {
  const value = repoInput.value.trim();
  if (!value) {
    return showRepoError("파일명을 입력해 주세요.");
  }
  clearRepoError();
  formData.repoName = value;
  return true;
}

repoInput.addEventListener("input", () => {
  updateRepoExperience();
  if (repoInput.getAttribute("aria-invalid") === "true") {
    validateRepo();
  }
});

repoNext.addEventListener("click", () => {
  if (validateRepo()) {
    showStep(1);
  } else {
    repoInput.focus();
  }
});

durationRange.addEventListener("input", () => {
  durationValue.textContent = durationValues[durationRange.value] + "커밋";
});

function syncQnaFields() {
  const open = qnaOption.checked;
  qnaOption.setAttribute("aria-expanded", String(open));
  qnaOptions.hidden = !open;
  qnaCountInputs.forEach(input => {
    input.disabled = !open;
  });
}

qnaOption.addEventListener("change", syncQnaFields);
syncQnaFields();

optionPrev.addEventListener("click", () => showStep(0));
optionNext.addEventListener("click", () => {
  formData.commitCount = durationValues[durationRange.value];
  formData.hasFocus = qnaOption.checked;
  const count = document.querySelector('input[name="qna-count"]:checked');
  formData.focusCount = count.value;
  summaryTitle.textContent = formData.repoName;
  summaryDuration.textContent = formData.commitCount + "커밋";
  summaryQna.textContent = formData.hasFocus
    ? formData.focusCount + "개 포함"
    : "미포함";
  showStep(2);
});

summaryPrev.addEventListener("click", () => {
  showStep(1);
});

function setSubmitState(loading, message) {
  reviewForm.setAttribute("aria-busy", String(loading));
  finishButton.disabled = loading;
  draftDiscard.disabled = loading;
  finishButton.textContent = loading ? "저장하는 중…" : "설정 완료하기 →";
  submitStatus.textContent = message;
}

function wait(ms) {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

reviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  // 1단계에서 Enter → 다음 단계로
  if (currentReviewStep === 0) {
    if (validateRepo()) showStep(1);
    return;
  }

  // 3단계에서만 최종 저장
  if (currentReviewStep !== 2) return;

  if (!validateRepo()) {
    showStep(0);
    window.requestAnimationFrame(() => {
      reviewForm.querySelector('[aria-invalid="true"]')?.focus();
    });
    return;
  }

  setSubmitState(true, "리뷰 요청을 저장하고 있습니다.");

  try {
    await wait(600);
    if (forceSaveFailure) {
      throw new Error("수업용 저장 실패");
    }
    const repoName = repoInput.value.trim();
    document.querySelector("#complete-message").textContent =
      `'${repoName}' 파일의 리뷰 요청을 저장했습니다. 필요하면 다시 설정할 수 있습니다.`;
    clearDraft();
    addSavedReview(repoName);
    setSubmitState(false, "리뷰 요청이 저장되었습니다.");
    showStep(3);
  } catch {
    setSubmitState(false, "저장하지 못했습니다. 입력한 내용은 그대로 두었습니다. 다시 시도해 주세요.");
  }
});

const ratingOpenButton = document.querySelector("#rating-open-button");
const ratingDialog = document.querySelector("#rating-dialog");
const ratingCancel = document.querySelector("#rating-cancel");
const ratingSubmit = document.querySelector("#rating-submit");
const ratingEditButton = document.querySelector("#rating-edit-button");
const ratingResult = document.querySelector("#rating-result");
const ratingResultStars = document.querySelector("#rating-result-stars");
const ratingResultComment = document.querySelector("#rating-result-comment");
const ratingError = document.querySelector("#rating-error");
const ratingComment = document.querySelector("#rating-comment");
const stars = document.querySelectorAll(".star");

let selectedRating = 0;

function updateStars(value) {
  stars.forEach((star, i) => {
    star.classList.toggle("is-active", i < value);
  });
  selectedRating = value;
}

stars.forEach((star) => {
  star.addEventListener("click", () => {
    updateStars(Number(star.dataset.value));
    ratingError.textContent = "";
  });
});

function openRatingDialog() {
  ratingError.textContent = "";
  ratingDialog.showModal();
}

ratingOpenButton.addEventListener("click", openRatingDialog);
ratingEditButton.addEventListener("click", openRatingDialog);

ratingCancel.addEventListener("click", () => {
  ratingDialog.close();
  ratingOpenButton.focus();
});

ratingSubmit.addEventListener("click", () => {
  const comment = ratingComment.value.trim();

  if (selectedRating === 0) {
    ratingError.textContent = "별점을 선택해 주세요.";
    return;
  }
  if (!comment) {
    ratingError.textContent = "평가 내용을 입력해 주세요.";
    ratingComment.focus();
    return;
  }

  ratingResultStars.textContent = "★".repeat(selectedRating) + "☆".repeat(5 - selectedRating);
  ratingResultComment.textContent = comment;
  ratingResult.hidden = false;
  const target = reviews.find((r) => r.id === currentReviewId);
  if (target) {
    target.rating = selectedRating;
    target.comment = comment;
    saveReviews();
    renderReviews();
  }
  ratingDialog.close();
  ratingEditButton.focus();
});

const navLinks = document.querySelectorAll(".main-nav a");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");

function updateCurrentNav() {
  const currentHash = window.location.hash;
  navLinks.forEach((link) => {
    const current = currentHash
      ? link.getAttribute("href") === currentHash
      : link === navLinks[0];
    link.classList.toggle("is-current", current);
    if (current) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  const currentLink = document.querySelector('.main-nav a[aria-current="location"]');
  const pageName = currentLink ? currentLink.textContent.trim() : "홈";
  document.title = pageName + " | 사내 Local AI 코딩";
}

window.addEventListener("hashchange", updateCurrentNav);
updateCurrentNav();

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !mainNav.classList.contains("is-open")) return;
  mainNav.classList.remove("is-open");
  menuToggle.textContent = "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.focus();
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.textContent = "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const historyKey = "review-history-v1";
const sampleReviews = [
  { id: "r1", title: "src/components/Button.tsx", complete: true, date: "2026-11-10" },
  { id: "r2", title: "src/utils/auth.ts", complete: false, date: "2026-11-12" },
  { id: "r3", title: "src/api/client.ts", complete: true, date: "2026-11-14" },
];

// 저장된 이력이 없으면 예시 이력으로 시작하고, 이후에는 저장한 요청과 함께 보관합니다.
function loadReviews() {
  try {
    const raw = localStorage.getItem(historyKey);
    if (raw === null) return sampleReviews.map((r) => ({ ...r }));
    const list = JSON.parse(raw);
    if (Array.isArray(list)) {
      return list.filter((r) => r && typeof r.id === "string" && typeof r.title === "string");
    }
  } catch {
    // 저장소를 읽지 못하면 예시 이력으로 시작합니다.
  }
  return sampleReviews.map((r) => ({ ...r }));
}

function saveReviews() {
  try {
    localStorage.setItem(historyKey, JSON.stringify(reviews));
  } catch {
    // 저장하지 못해도 현재 화면의 이력은 그대로 둡니다.
  }
}

let reviews = loadReviews();
let currentReviewId = null; // 방금 저장한 리뷰 요청(평가를 연결할 대상)
let openedReviewId = null; // 내용 보기가 펼쳐진 이력

const filterButtons = document.querySelectorAll(".filter-button");
const reviewList = document.querySelector("#review-list");
const historyEmpty = document.querySelector("#history-empty");
const historyEmptyAll = document.querySelector("#history-empty-all");
const historyStatus = document.querySelector("#history-status");
const historyCount = document.querySelector("#history-count");
const historyClear = document.querySelector("#history-clear");
const historyOpenButton = document.querySelector("#history-open-button");
let currentFilter = "all";

function getVisibleReviews() {
  return reviews
    .filter((r) => {
      if (currentFilter === "all") return true;
      if (currentFilter === "complete") return r.complete;
      return !r.complete;
    })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// 저장에 성공한 리뷰 요청을 이력에 '대기중'으로 추가합니다(실제 분석은 시작되지 않음).
function addSavedReview(title) {
  const review = { id: "u" + Date.now(), title, complete: false, date: todayString() };
  reviews.unshift(review);
  currentReviewId = review.id;
  saveReviews();
  renderReviews();
  return review;
}

function createText(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function createReviewDetail(review) {
  const detail = document.createElement("div");
  detail.className = "review-detail";
  const rating = Number(review.rating);
  if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
    const stars = createText("p", "review-detail-stars", "★".repeat(rating) + "☆".repeat(5 - rating));
    stars.setAttribute("aria-label", `별점 ${rating}점`);
    detail.append(
      createText("p", "review-detail-label", "별점"),
      stars,
      createText("p", "review-detail-label", "평가 내용"),
      createText("p", "review-detail-comment", review.comment || ""),
    );
  } else {
    detail.append(createText("p", "review-detail-empty", "아직 등록된 평가가 없어요."));
  }
  return detail;
}

function createReviewCard(review) {
  const card = document.createElement("div");
  card.className = review.complete ? "review-card" : "review-card is-pending";
  card.setAttribute("role", "listitem");

  const top = document.createElement("div");
  top.className = "review-card-header";
  top.append(
    createText("strong", "review-title", review.title),
    createText(
      "span",
      "review-badge " + (review.complete ? "is-complete" : "is-pending"),
      review.complete ? "완료" : "대기중",
    ),
  );

  const date = new Date(review.date);
  const dateEl = createText("time", "review-date", "");
  if (!Number.isNaN(date.getTime())) {
    dateEl.textContent = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric", month: "long", day: "numeric",
    }).format(date);
    dateEl.dateTime = review.date;
  }

  const actions = document.createElement("div");
  actions.className = "review-actions";
  const isOpen = review.id === openedReviewId;
  const openButton = createText("button", "button button-secondary", isOpen ? "내용 닫기" : "내용 보기");
  openButton.type = "button";
  openButton.setAttribute("aria-expanded", String(isOpen));
  openButton.dataset.action = "open";
  openButton.dataset.id = review.id;
  const toggleButton = createText(
    "button", "button button-text",
    review.complete ? "대기중으로 되돌리기" : "완료 처리하기",
  );
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = review.id;
  actions.append(openButton, toggleButton);

  card.append(top, dateEl, actions);
  if (isOpen) card.append(createReviewDetail(review));
  return card;
}

function renderReviews() {
  const visible = getVisibleReviews();
  const total = reviews.length;
  reviewList.replaceChildren();
  historyEmptyAll.hidden = total !== 0;
  historyEmpty.hidden = total === 0 || visible.length !== 0;
  reviewList.hidden = visible.length === 0;
  historyClear.hidden = total === 0;
  historyCount.textContent = total === 0
    ? "저장된 리뷰 이력이 없습니다."
    : `전체 ${total}개 중 ${visible.length}개 표시`;
  visible.forEach((review) => {
    reviewList.append(createReviewCard(review));
  });
}

function announceFilter() {
  const count = getVisibleReviews().length;
  const name = document.querySelector('.filter-button[aria-pressed="true"]').textContent.trim();
  historyStatus.textContent = count > 0
    ? `${name} 리뷰 ${count}개가 표시됩니다.`
    : `${name} 리뷰가 없습니다. 다른 상태를 선택해 보세요.`;
}

reviewList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const review = reviews.find((r) => r.id === button.dataset.id);
  if (!review) return;
  if (button.dataset.action === "open") {
    openedReviewId = openedReviewId === review.id ? null : review.id;
    renderReviews();
    historyStatus.textContent = openedReviewId
      ? `${review.title}의 내용을 펼쳤습니다.`
      : `${review.title}의 내용을 접었습니다.`;
    reviewList.querySelector(`button[data-action="open"][data-id="${review.id}"]`)?.focus();
    return;
  }
  if (button.dataset.action !== "toggle") return;
  review.complete = !review.complete;
  saveReviews();
  renderReviews();
  announceFilter();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderReviews();
    announceFilter();
  });
});

historyClear.addEventListener("click", () => {
  reviews = [];
  saveReviews();
  renderReviews();
  historyStatus.textContent = "리뷰 이력을 모두 지웠습니다.";
});

historyOpenButton.addEventListener("click", () => {
  currentFilter = "all";
  filterButtons.forEach((item) => {
    const selected = item.dataset.filter === "all";
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  renderReviews();
  document.querySelector("#history").scrollIntoView();
  const heading = document.querySelector("#history h2");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
});

renderReviews();

restartButton.addEventListener("click", () => {
  clearDraft();
  formData.repoName = "";
  formData.commitCount = "3";
  formData.hasFocus = false;
  formData.focusCount = "2";
  repoInput.value = "";
  repoCount.textContent = "0 / 100자";
  repoHelp.textContent = "리뷰할 파일 경로를 입력해 주세요.";
  repoError.textContent = "";
  repoInput.removeAttribute("aria-invalid");
  repoField.classList.remove("is-valid", "has-error");
  durationRange.value = "1";
  durationValue.textContent = "3커밋";
  qnaOption.checked = false;
  syncQnaFields();
  document.querySelector('input[name="qna-count"][value="2"]').checked = true;
  summaryTitle.textContent = "";
  summaryDuration.textContent = "";
  summaryQna.textContent = "";
  setSubmitState(false, "");
  currentReviewId = null;
  selectedRating = 0;
  updateStars(0);
  ratingComment.value = "";
  ratingResult.hidden = true;
  ratingResultStars.textContent = "";
  ratingResultComment.textContent = "";
  showStep(0);
  repoInput.focus();
});

reviewForm.addEventListener("input", saveDraft);
reviewForm.addEventListener("change", saveDraft);

function restoreDraft() {
  const draft = readDraft();
  if (!draft) return;

  repoInput.value = draft.repoName.slice(0, repoInput.maxLength > 0 ? repoInput.maxLength : 100);
  updateRepoExperience();

  const duration = ["0", "1", "2"].includes(draft.duration) ? draft.duration : "1";
  durationRange.value = duration;
  durationValue.textContent = durationValues[duration] + "커밋";
  qnaOption.checked = draft.focus === true;
  const count = ["1", "2", "3"].includes(String(draft.focusCount)) ? String(draft.focusCount) : "2";
  document.querySelector(`input[name="qna-count"][value="${count}"]`).checked = true;
  syncQnaFields();

  const validStep = Number.isInteger(draft.step) && draft.step >= 0 && draft.step <= 2;
  const step = validStep && repoInput.value.trim().length >= 1 ? draft.step : 0;
  if (step >= 1) {
    formData.repoName = repoInput.value.trim();
    formData.commitCount = durationValues[duration];
    formData.hasFocus = qnaOption.checked;
    formData.focusCount = count;
  }
  if (step === 2) {
    summaryTitle.textContent = formData.repoName;
    summaryDuration.textContent = formData.commitCount + "커밋";
    summaryQna.textContent = formData.hasFocus ? formData.focusCount + "개 포함" : "미포함";
  }
  agreeCheck.checked = true;
  handleAgreeChange();
  reviewFlow.hidden = false;
  showStep(step);
  draftStatus.textContent = `작성 내용을 불러왔어요. ${step + 1}단계부터 이어서 작성하세요.`;
  draftDiscard.hidden = false;
}
// 브라우저가 체크박스를 임의로 복원해도 동의와 버튼 상태가 어긋나지 않게 먼저 초기화
agreeCheck.checked = false;
handleAgreeChange();
restoreDraft();

draftDiscard.addEventListener("click", () => {
  if (reviewForm.getAttribute("aria-busy") === "true") return;
  restartButton.click();
  draftStatus.textContent = "처음부터 입력할 수 있어요.";
});
