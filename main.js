// Edit this object to customize the story, riddles, accepted answers, and hints.
    const CHRISTMAS_QUIZ = {
      introTitle: "Merry Christmas!",
      introMessage: "サンタさんからちょっとした謎解きのプレゼントだよ",
      passcode: "あるようで無いクリスマス",
      puzzles: [
        {
          title: "Question 1",
          prompt: "かぞえきれないほどの動物たちが、ある船に乗り込んでいきます。が、その船は普通の船ではなく、大洪水から命を守るために造られたものでした。よし、トナカイもちゃんといますね。\n\nさて、その船の名前はなんでしょう？",
          answers: ["ノアの方舟", "ノアのはこぶね", "ノアの箱舟"],
          hints: ["聖書に登場する船です。"]
        },
        {
          title: "Question 2",
          prompt: "がらりと景色が変わり、山や湖が雪や氷に覆われる季節がやってきました。くつを履き替え、板やそりなどを使って楽しむ競技がしたくなりますね。\n\nこれらを何と呼ぶでしょう？",
          answers: ["ウィンタースポーツ", "ウインタースポーツ"],
          hints: ["スキーやスノーボードなどがあります。"]
        },
        {
          title: "Question 3",
          prompt: "みんな、プレゼントをもらうときには中身だけでなく、見た目にもわくわくするものです。ふだんより特別な贈り物に見えるよう、包装紙やリボンで飾ります。\n\nそれを何というでしょう？",
          answers: ["ラッピング", "ラップ"],
          hints: ["プレゼントを包むときに使う言葉です。"]
        }
      ],
      finishTitle: "プレゼントを探しに行こう！",
      finishMessage: "文字を順番に合わせて、隠し場所を推理してみてね。",
      giftLocation: "もう一度じっくり見直してみよう"
    };

    const screens = {
      intro: document.querySelector("#intro"),
      interlude: document.querySelector("#interlude"),
      puzzle: document.querySelector("#puzzle"),
      finish: document.querySelector("#finish"),
      result: document.querySelector("#result"),
      choice: document.querySelector("#choice"),
      reveal: document.querySelector("#reveal")
    };
    const answerInput = document.querySelector("#answer-input");
    const introPasscode = document.querySelector("#intro-passcode");
    const introFeedback = document.querySelector("#intro-feedback");
    const sparkleField = document.querySelector("#sparkle-field");
    const feedback = document.querySelector("#feedback");
    const hintBox = document.querySelector("#hint-box");
    const hintButton = document.querySelector("#hint-button");
    let puzzleIndex = 0;
    let hintIndex = 0;
    let isTransitioning = false;
    let perfectCount = 0;
    let usedHint = false;
    let answeredIncorrectly = false;
    let quizStartedAt = 0;

    function showScreen(name) {
      Object.entries(screens).forEach(([screenName, element]) => {
        element.hidden = screenName !== name;
        if (screenName === name) {
          element.classList.remove("scene");
          void element.offsetWidth;
          element.classList.add("scene");
        }
      });
    }

    function renderPuzzle() {
      const puzzle = CHRISTMAS_QUIZ.puzzles[puzzleIndex];
      hintIndex = 0;
      usedHint = false;
      answeredIncorrectly = false;
      document.querySelector("#progress-count").textContent =
        `${String(puzzleIndex + 1).padStart(2, "0")} / ${String(CHRISTMAS_QUIZ.puzzles.length).padStart(2, "0")}`;
      document.querySelector("#progress-bar").style.width =
        `${((puzzleIndex + 1) / CHRISTMAS_QUIZ.puzzles.length) * 100}%`;
      document.querySelector("#puzzle-title").textContent = puzzle.title;
      document.querySelector("#riddle-copy").textContent = puzzle.prompt;
      answerInput.value = "";
      answerInput.setAttribute("aria-label", `${puzzle.title}の答え`);
      feedback.textContent = "";
      feedback.classList.remove("is-error");
      hintBox.textContent = "";
      hintButton.textContent = "ヒントを見る";
      hintButton.setAttribute("aria-expanded", "false");
      hintButton.disabled = puzzle.hints.length === 0;
      showScreen("puzzle");
      answerInput.focus({ preventScroll: true });
    }

    function normalizeAnswer(value) {
      return value.trim().normalize("NFKC").replace(/[\s　]/g, "").toLocaleLowerCase("ja");
    }

    function scatterSparkles() {
      sparkleField.replaceChildren();
      const fieldBounds = sparkleField.getBoundingClientRect();
      const blockedAreas = [];
      const addTextAreas = (element, clearance) => {
        const textWalker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        let textNode = textWalker.nextNode();
        while (textNode) {
          const range = document.createRange();
          range.selectNodeContents(textNode);
          for (const rect of range.getClientRects()) {
            blockedAreas.push({
              left: rect.left - fieldBounds.left - clearance,
              right: rect.right - fieldBounds.left + clearance,
              top: rect.top - fieldBounds.top - clearance,
              bottom: rect.bottom - fieldBounds.top + clearance
            });
          }
          textNode = textWalker.nextNode();
        }
      };

      addTextAreas(document.querySelector("#interlude h2"), 14);
      addTextAreas(document.querySelector("#interlude .eyebrow"), 14);
      addTextAreas(document.querySelector("#interlude-next"), 14);

      const sparkleSize = 36;
      const positions = [];
      for (let index = 0; index < 18; index += 1) {
        let position;
        for (let attempt = 0; attempt < 120; attempt += 1) {
          const x = Math.random() * Math.max(0, fieldBounds.width - sparkleSize);
          const y = Math.random() * Math.max(0, fieldBounds.height - sparkleSize);
          const overlapsText = blockedAreas.some((area) =>
            x + sparkleSize > area.left &&
            x < area.right &&
            y + sparkleSize > area.top &&
            y < area.bottom
          );
          const tooClose = positions.some((other) =>
            Math.hypot(x - other.x, y - other.y) < 32
          );
          if (!overlapsText && !tooClose) {
            position = { x, y };
            break;
          }
        }

        if (!position) continue;
        positions.push(position);
        const sparkle = document.createElement("span");
        sparkle.className = "sparkle";
        sparkle.textContent = index % 2 === 0 ? "✦" : "✧";
        sparkle.style.setProperty("--x", `${position.x}px`);
        sparkle.style.setProperty("--y", `${position.y}px`);
        sparkle.style.setProperty("--delay", `${Math.random() * 2.4}s`);
        sparkleField.append(sparkle);
      }
    }

    function celebrateAnswer() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const colors = ["#bd6267", "#67977a", "#e9c77d"];
      for (let index = 0; index < 18; index += 1) {
        const piece = document.createElement("span");
        piece.className = "celebration";
        piece.style.background = colors[index % colors.length];
        piece.style.setProperty("--x", `${-140 + Math.random() * 280}px`);
        piece.style.setProperty("--y", `${70 + Math.random() * 130}px`);
        piece.style.setProperty("--rotation", `${180 + Math.random() * 540}deg`);
        document.body.append(piece);
        window.setTimeout(() => piece.remove(), 950);
      }
    }

    function formatElapsed(milliseconds) {
      const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function showResult() {
      document.querySelector("#perfect-count").textContent = `${perfectCount} / 3`;
      document.querySelector("#elapsed-time").textContent = formatElapsed(Date.now() - quizStartedAt);
      showScreen("result");
    }

    let branchChoice = "";
    let revealStage = 1;

    const revealTitle = document.querySelector("#reveal-title");
    const revealAnswerForm = document.querySelector("#reveal-answer-form");
    const revealAnswerInput = document.querySelector("#reveal-answer-input");
    const revealFeedback = document.querySelector("#reveal-feedback");
    const revealNext = document.querySelector("#reveal-next");
    const maskedPuzzles = document.querySelector("#masked-puzzles");

    function startReveal(choice) {
      branchChoice = choice;
      revealStage = 1;
      revealAnswerInput.value = "";
      revealFeedback.textContent = "";
      revealFeedback.classList.remove("is-error");
      revealTitle.textContent = "3つの答えの最初の文字を出題順に並べると…？";
      revealAnswerForm.hidden = false;
      revealAnswerInput.placeholder = "ひらがな 3文字";
      maskedPuzzles.hidden = true;
      revealNext.hidden = true;
      showScreen("reveal");
      revealAnswerInput.focus();
    }

    function showRevealNextStage() {
      revealFeedback.textContent = "";
      revealFeedback.classList.remove("is-error");
      revealAnswerForm.hidden = true;
      maskedPuzzles.hidden = true;
      revealNext.hidden = false;

      if (revealStage === 2) {
        revealTitle.textContent = branchChoice === "bread"
          ? "では、3つの問題の最初の文字を出題順に並べると…？"
          : "では、3つの問題の二文目の最初の文字を出題順に並べると…？";
        revealNext.textContent = "次へ";
      } else if (revealStage === 4) {
        maskedPuzzles.replaceChildren();
        CHRISTMAS_QUIZ.puzzles.forEach((puzzle, index) => {
          const item = document.createElement("p");
          item.className = "masked-puzzle";

          const number = document.createElement("strong");
          number.textContent = `Question ${index + 1}`;
          item.append(number);

          let sentenceIndex = 0;
          const maskedPrompt = puzzle.prompt.replace(/[^。]*。/g, (sentence) => {
            sentenceIndex += 1;
            const sentenceToMask = branchChoice === "bread" ? 1 : 2;
            return sentenceIndex === sentenceToMask
              ? `${"＊".repeat(Array.from(sentence).length)}\n`
              : sentence;
          });
          const copy = document.createTextNode(maskedPrompt);
          item.append(copy);
          maskedPuzzles.append(item);
        });
        maskedPuzzles.hidden = false;
        revealTitle.textContent = "ヒントは\nちゃんとあなたが持ってるよ";
        revealNext.textContent = "答えを入力する";
      } else if (revealStage === 5) {
        revealAnswerInput.value = "";
        revealAnswerInput.placeholder = "ひらがな 6文字";
        revealAnswerForm.hidden = false;
        revealNext.hidden = true;
        revealTitle.textContent = branchChoice === "bread"
          ? "3つの問題の最初の文字を出題順に並べ、そこにさっきのひらがな3文字をくっつけると…？"
          : "3つの問題の二文目の最初の文字を出題順に並べ、そこにさっきのひらがな3文字をくっつけると…？";
        revealAnswerInput.focus();
      }
    }

    function showFinalReveal() {
      revealStage = 6;
      revealAnswerForm.hidden = true;
      maskedPuzzles.hidden = true;
      revealNext.hidden = true;
      revealFeedback.textContent = "";
      revealTitle.textContent = branchChoice === "bread"
        ? "鏡の裏…？"
        : "楽譜の裏…？";
    }

    function handleAnswer(event) {
      event.preventDefault();
      if (isTransitioning) return;

      const puzzle = CHRISTMAS_QUIZ.puzzles[puzzleIndex];
      const answer = normalizeAnswer(answerInput.value);
      const isCorrect = puzzle.answers.some((candidate) => normalizeAnswer(candidate) === answer);

      if (!isCorrect) {
        answeredIncorrectly = true;
        feedback.textContent = "もう一度考えてみてね。ヒントも使えるよ。";
        feedback.classList.add("is-error");
        answerInput.focus();
        return;
      }

      if (!usedHint && !answeredIncorrectly) {
        perfectCount += 1;
      }
      isTransitioning = true;
      feedback.textContent = "正解！すてきなひらめきです。";
      feedback.classList.remove("is-error");
      celebrateAnswer();
      window.setTimeout(() => {
        puzzleIndex += 1;
        if (puzzleIndex < CHRISTMAS_QUIZ.puzzles.length) {
          renderPuzzle();
        } else {
          showResult();
        }
        isTransitioning = false;
      }, 2000);
    }

    document.querySelector("#intro-title").textContent = CHRISTMAS_QUIZ.introTitle;
    document.querySelector("#intro-copy").textContent = CHRISTMAS_QUIZ.introMessage;
    document.querySelector("#finish-title").textContent = CHRISTMAS_QUIZ.finishTitle;
    document.querySelector("#finish-copy").textContent = CHRISTMAS_QUIZ.finishMessage;
    document.querySelector("#finish-place").textContent = CHRISTMAS_QUIZ.giftLocation;

    document.querySelector("#intro-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const passcode = normalizeAnswer(introPasscode.value);
      if (passcode !== normalizeAnswer(CHRISTMAS_QUIZ.passcode)) {
        introFeedback.textContent = "そうなんだ。\nこの謎解きを作ったサンタさんは\n違うクリスマスを想定していたみたいだけどね。";
        introFeedback.classList.add("is-error");
        introPasscode.focus();
        return;
      }

      introFeedback.textContent = "";
      introFeedback.classList.remove("is-error");
      puzzleIndex = 0;
      perfectCount = 0;
      showScreen("interlude");
      document.fonts.ready.then(() => {
        if (!screens.interlude.hidden) {
          window.requestAnimationFrame(scatterSparkles);
        }
      });
    });
    document.querySelector("#interlude-next").addEventListener("click", () => {
      quizStartedAt = Date.now();
      renderPuzzle();
    });
    document.querySelector("#result-next").addEventListener("click", () => showScreen("choice"));
    document.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => startReveal(button.dataset.choice));
    });
    revealAnswerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const answer = normalizeAnswer(revealAnswerInput.value);

      if (revealStage === 1) {
        if (answer !== "のうら") {
          revealFeedback.textContent = "もう一度考えてみてね。ひらがなで入力してみて。";
          revealFeedback.classList.add("is-error");
          revealAnswerInput.focus();
          return;
        }

        revealStage = 2;
        showRevealNextStage();
        return;
      }

      if (revealStage === 5) {
        const expectedAnswer = branchChoice === "bread" ? "かがみのうら" : "がくふのうら";
        if (answer !== expectedAnswer) {
          revealFeedback.textContent = "もう一度考えてみてね。";
          revealFeedback.classList.add("is-error");
          revealAnswerInput.focus();
          return;
        }

        showFinalReveal();
      }
    });
    revealNext.addEventListener("click", () => {
      revealStage = revealStage === 2 ? 4 : revealStage + 1;
      if (revealStage <= 5) {
        showRevealNextStage();
      }
    });
    document.querySelector("#answer-form").addEventListener("submit", handleAnswer);
    hintButton.addEventListener("click", () => {
      const hints = CHRISTMAS_QUIZ.puzzles[puzzleIndex].hints;
      if (hintIndex >= hints.length) return;
      usedHint = true;
      hintBox.textContent = hints[hintIndex];
      hintIndex += 1;
      hintButton.setAttribute("aria-expanded", "true");
      hintButton.textContent = hintIndex < hints.length ? "もうひとつヒントを見る" : "頑張って！";
      hintButton.disabled = hintIndex >= hints.length;
    });

    const snow = document.querySelector("#snowfall");
    const snowCount = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 64;
    for (let index = 0; index < snowCount; index += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.style.setProperty("--x", `${Math.random() * 100}%`);
      flake.style.setProperty("--size", `${2 + Math.random() * 3}px`);
      flake.style.setProperty("--opacity", `${0.2 + Math.random() * 0.45}`);
      flake.style.setProperty("--duration", `${14 + Math.random() * 10}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 20}s`);
      flake.style.setProperty("--drift", `${-45 + Math.random() * 90}px`);
      snow.append(flake);
    }
