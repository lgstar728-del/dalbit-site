// 달빛공방 소개 사이트 동작
// 1) 휴대폰 메뉴 열고 닫기
// 2) "달 스툴 문의하기"를 누르면 문의 양식의 가구 칸을 달 스툴로 맞추기
// 3) 문의 양식: 21st.dev Contact Form 의 상태 흐름(idle → pending → success/error)을
//    React 없이 옮김. 아직 실제로 보내지는 않는다.

(function () {
  // 1) 휴대폰 메뉴
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");

  function closeMenu() {
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = "메뉴";
  }

  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "닫기" : "메뉴";
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  // 2) 문의 주제 미리 고르기
  var topicSelect = document.getElementById("cf-topic");
  document.querySelectorAll("[data-topic]").forEach(function (el) {
    el.addEventListener("click", function () {
      topicSelect.value = el.getAttribute("data-topic");
    });
  });

  // 3) 문의 양식
  var section = document.getElementById("contact");
  var form = document.getElementById("contact-form");
  var submitBtn = form.querySelector(".btn-submit");
  var successEl = form.querySelector(".form-success");
  var errorEl = form.querySelector(".form-error");

  var labels = {
    submit: "문의 보내기",
    pending: "보내는 중…",
    success: "입력 확인이 끝났습니다. 보내기 기능은 준비 중이라 아직 공방으로 전달되지는 않습니다.",
    invalid: "이름, 이메일, 문의 내용을 모두 바르게 적어 주세요.",
    error: "문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요."
  };

  function setStatus(status) {
    section.dataset.status = status;
    form.dataset.status = status;
    var pending = status === "pending";
    submitBtn.disabled = pending;
    submitBtn.textContent = pending ? labels.pending : labels.submit;
    successEl.textContent = status === "success" ? labels.success : "";
    if (status !== "error") errorEl.textContent = "";
  }

  // 입력하면 빨간 테두리 지우기
  form.querySelectorAll("input, textarea").forEach(function (el) {
    el.addEventListener("input", function () {
      el.removeAttribute("aria-invalid");
    });
  });

  // 지금은 실제로 보내지 않는다. 나중에 Supabase 등에 연결할 때 이 함수만 바꾸면 된다.
  function sendInquiry(values) {
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(values); }, 800);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (form.dataset.status === "pending") return;

    // 브라우저 기본 검사로 빈칸, 이메일 형식 확인
    var firstInvalid = null;
    form.querySelectorAll("[required]").forEach(function (el) {
      var ok = el.checkValidity() && el.value.trim() !== "";
      if (ok) {
        el.removeAttribute("aria-invalid");
      } else {
        el.setAttribute("aria-invalid", "true");
        if (!firstInvalid) firstInvalid = el;
      }
    });
    if (firstInvalid) {
      setStatus("error");
      errorEl.textContent = labels.invalid;
      firstInvalid.focus();
      return;
    }

    var data = new FormData(form);
    var values = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      topic: String(data.get("topic") || ""),
      message: String(data.get("message") || "")
    };

    setStatus("pending");
    sendInquiry(values)
      .then(function () {
        form.reset();
        setStatus("success");
      })
      .catch(function () {
        setStatus("error");
        errorEl.textContent = labels.error;
      });
  });
})();
