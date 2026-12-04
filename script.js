const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function make(tag, className = "", text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function setupMemory() {
  const panel = $("#memory");
  if (!panel) return;

  const buttons = $$(".cells button", panel);
  const numbers = buttons.map((button) => $("strong", button));
  const original = numbers.map((number) => Number(number.textContent));
  let values = [...original];
  let selected = 0;

  function render() {
    buttons.forEach((button, index) => {
      numbers[index].textContent = values[index];
      button.setAttribute("aria-pressed", String(index === selected));
      button.setAttribute("aria-label", `index ${index} ، القيمة ${values[index]}`);
    });

    $("#read-code").textContent = `cout << marks[${selected}];`;
    $("#write-code").textContent = `marks[${selected}] = 99;`;
    $("#memory-value").value = values[selected];
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      selected = index;
      render();
    });
  });

  $("#write").addEventListener("click", () => {
    values[selected] = 99;
    render();
  });

  $("#reset").addEventListener("click", () => {
    values = [...original];
    selected = 0;
    render();
  });

  render();
}

function setupMatrix() {
  const table = $("#matrix");
  if (!table) return;

  const buttons = $$("button", table);
  const rowHeaders = $$('th[scope="row"]', table);
  const colHeaders = $$('th[scope="col"]', table);

  function select(button) {
    const { row, col } = button.dataset;

    buttons.forEach((cell) => {
      const selected = cell === button;
      const sameAxis = cell.dataset.row === row || cell.dataset.col === col;
      cell.classList.toggle("trace", sameAxis && !selected);
      cell.setAttribute("aria-pressed", String(selected));
    });

    rowHeaders.forEach((header, index) => header.classList.toggle("axis", index === Number(row)));
    colHeaders.forEach((header, index) => header.classList.toggle("axis", index === Number(col)));
    $("#matrix-code").textContent = `cout << grades[${row}][${col}];`;
    $("#matrix-note").textContent = `الصف ${row} والعمود ${col} ، القيمة ${button.textContent}`;
  }

  buttons.forEach((button) => {
    const { row, col } = button.dataset;
    button.setAttribute("aria-label", `الصف ${row} والعمود ${col} ، القيمة ${button.textContent}`);
    button.addEventListener("click", () => select(button));
  });

  select($('[aria-pressed="true"]', table));
}

// ترتيب كل سؤال هو النص ، الكود ، الخيارات ، رقم الصح من صفر ، الشرح ، التلميح
const categories = [
  {
    name: "الأساسيات",
    description: "تعريف الأراي والحجم والـ index وتعديل الخانات",
    questions: [
      [
        "كم خانة حجزنا؟", "int marks[5];",
        ["4", "5", "6"], 1,
        "الرقم بين الأقواس وقت التعريف هو عدد الخانات",
        "طلع على الرقم اللي بعد اسم الأراي"
      ],
      [
        "كيف بنقرأ أول خانة؟", "int a[] = {8, 4, 6};",
        ["a[0]", "a[1]", "a[3]"], 0,
        "أول خانة رقمها صفر",
        "العد ببلش من صفر"
      ],
      [
        "كم خانة عمل المترجم؟", "int a[] = {8, 4, 6, 2};",
        ["3", "5", "4"], 2,
        "حدد الحجم من عدد القيم اللي كتبناها",
        "عد القيم اللي بين الأقواس المعقوفة"
      ],
      [
        "شو قيمة الخانة الثالثة؟", "int a[4] = {8, 4};",
        ["4", "0", "بتضل بدون قيمة"], 1,
        "عطينا أول خانتين قيم والباقي أخذ صفر",
        "هون استعملنا الأقواس المعقوفة وقت التعريف"
      ],
      [
        "أي سطر بغيّر قيمة الخانة الثالثة لـ 99؟", "int a[5] = {};",
        ["a[3] = 99;", "a[99] = 2;", "a[2] = 99;"], 2,
        "الخانة الثالثة رقمها 2",
        "عد الخانات من صفر"
      ],
      [
        "أي رقم برا حدود الأراي؟", "int a[4] = {};",
        ["4", "3", "0"], 0,
        "عندك أربع خانات وأرقامها من 0 لحد 3",
        "آخر رقم أقل من الحجم بواحد"
      ],
      [
        "شو بتصير قيمة أول خانة؟", "int a[] = {80, 90, 75};\na[0] = a[2];",
        ["80", "90", "75"], 2,
        "السطر الثاني بنسخ قيمة الخانة الثالثة للأولى",
        "اقرأ قيمة الخانة اللي عيمين المساواة"
      ],
      [
        "أي تعريف بعمل ست خانات وكلها صفر؟", "",
        ["int a[6] = {};", "int a[] = {6};", "int a[6] = {6};"], 0,
        "حددنا الحجم بستة والأقواس الفاضية بتصفرهم كلهم",
        "فرق بين عدد الخانات وبين القيمة اللي جوّا أول خانة"
      ],
      [
        "كم صف بالجدول؟", "int grid[2][4] = {};",
        ["4", "2", "8"], 1,
        "أول رقم بالحجم للصفوف والثاني للأعمدة",
        "طلع على أول قوس مربع بسطر التعريف"
      ],
      [
        "كيف بتوصل للصف الثاني والعمود الثالث؟", "int grid[2][3] = {};",
        ["grid[2][3]", "grid[2][1]", "grid[1][2]"], 2,
        "رقم الصف 1 ورقم العمود 2 لأن الاثنين ببلشوا من صفر",
        "اكتب رقم الصف أول شي وبعدين رقم العمود"
      ]
    ]
  },
  {
    name: "تتبّع الكود",
    description: "امشِ سطر سطر وشوف شو بتصير قيم الخانات",
    questions: [
      [
        "شو بتصير قيمة الخانة الثانية؟", "int a[] = {3, 6, 9};\na[1] = a[0] + a[2];",
        ["12", "9", "15"], 0,
        "جمعنا 3 و9 وخزنا 12 بالخانة الثانية",
        "اجمع أول قيمة مع الثالثة"
      ],
      [
        "شو بتصير قيمة الخانة الثالثة؟", "int a[] = {2, 4, 6};\na[0] = 8;\na[2] = a[0];",
        ["2", "8", "6"], 1,
        "أول خانة صارت 8 قبل ما ننسخها للثالثة",
        "اقرأ أول خانة بعد التعديل"
      ],
      [
        "شو بصير ترتيب القيم؟", "int a[] = {2, 4, 6};\nint temp = a[0];\na[0] = a[2];\na[2] = temp;",
        ["6 4 6", "2 4 6", "6 4 2"], 2,
        "حفظنا 2 بـ temp وبعدين بدلنا الطرفين",
        "اكتب شو انحفظ بـ temp قبل التعديل"
      ],
      [
        "شو بصير ترتيب القيم؟", "int a[] = {2, 4, 6};\na[0] = a[2];\na[2] = a[0];",
        ["6 4 6", "6 4 2", "2 4 2"], 0,
        "قيمة أول خانة صارت 6 قبل ما نقرأها بالسطر الأخير",
        "بعد أول تعديل شو ضل بالأراي من القيمة 2؟"
      ],
      [
        "أي خانة بتتغير؟", "int a[] = {5, 1, 7};\nint i = a[1];\na[i] = 9;",
        ["الأولى", "الثانية", "الثالثة"], 1,
        "قيمة i هي 1 ، يعني بنعدّل الخانة الثانية",
        "أول شي احسب قيمة i"
      ],
      [
        "شو بتصير قيمة الخانة الأولى؟", "int a[] = {5, 4, 3};\na[0] += a[1];\na[0] -= a[2];",
        ["9", "2", "6"], 2,
        "أول تعديل بعطي 9 والثاني بطرح 3",
        "احسب أول تعديل قبل ما تطرح"
      ],
      [
        "شو بصير ترتيب القيم؟", "int a[4] = {3, 5};\na[2] = a[0];\na[0] = a[3];",
        ["0 5 3 0", "3 5 3 0", "0 5 0 3"], 0,
        "نسخنا 3 للثالثة وبعدين نسخنا صفر من الرابعة للأولى",
        "اكتب القيم الأربع قبل أي تعديل"
      ],
      [
        "شو بتصير قيمة الخانة الثانية؟", "int a[] = {2, 5, 8};\nint x = a[0];\na[0] = 7;\na[1] = x + a[0];",
        ["14", "9", "7"], 1,
        "المتغير x حفظ 2 وأول خانة صارت 7",
        "تعديل أول خانة ما بغير القيمة اللي خزناها قبل بـ x"
      ],
      [
        "شو بتصير قيمة أول خانة بالصف الثاني؟", "int a[2][2] = {{1, 2}, {3, 4}};\na[1][0] = a[0][1] + a[1][1];",
        ["3", "5", "6"], 2,
        "قرأنا 2 و4 وخزنا الناتج بالصف الثاني والعمود الأول",
        "لكل قيمة حدد الصف وبعدين العمود"
      ],
      [
        "شو بصير ترتيب القيم؟", "int a[] = {3, 6, 9};\na[0] = a[1];\na[1] = a[2];\na[2] = a[0];",
        ["6 9 6", "6 9 3", "9 9 6"], 0,
        "لما وصلنا للسطر الأخير أول خانة كانت صارت 6",
        "حدّث الخانات بعد كل سطر"
      ]
    ]
  },
  {
    name: "أوجد الخطأ",
    description: "شوف وين المشكلة واختار التصليح المناسب",
    questions: [
      [
        "شو المشكلة بهالتعريف؟", "int a[2] = {3, 4, 5};",
        ["في قيم زيادة", "نوع القيم غلط", "التعريف صح"], 0,
        "عندك ثلاث قيم لخانتين",
        "قارن عدد الخانات بعدد القيم"
      ],
      [
        "أي سطر من الخيارات بطبع آخر قيمة؟", "int a[3] = {10, 20, 30};\ncout << a[3];",
        ["cout << a[1];", "cout << a[2];", "cout << a[3];"], 1,
        "آخر خانة بأراي حجمها 3 رقمها 2",
        "عدد الخانات غير رقم آخر خانة"
      ],
      [
        "شو التصليح إذا بدنا ثلاث خانات أصفار؟", "int a[];",
        ["int a[] = {};", "int a[0] = {};", "int a[3] = {};"], 2,
        "حددنا عدد الخانات وخليّنا المترجم يصفرها",
        "المترجم بده يعرف كم خانة يعمل"
      ],
      [
        "ليش هالسطر ما بزبط؟", "int a[3] = {2, 4, 6};\nint b[3] = {};\nb = a;",
        ["الأراي العادية بننسخها خانة خانة", "اسم b قصير", "الأراي b لازم تكون أكبر"], 0,
        "المساواة بين أرايين عاديات ما بتنسخ الخانات",
        "المشكلة بطريقة النسخ حتى لو الأحجام نفس الشي"
      ],
      [
        "شو الشرط اللي بخلي الحلقة تمر عالخانات الثلاث بس؟", "int a[3] = {1, 2, 3};\nfor (int i = 0; i <= 3; i++) {\n    cout << a[i];\n}",
        ["i > 3", "i < 3", "i < 2"], 1,
        "هيك i بتكون 0 و1 و2 بس",
        "عند 3 لازم الحلقة توقف قبل ما تحاول تقرأ الخانة"
      ],
      [
        "أي تعريف مناسب لأربع قيم فيها كسور؟", "",
        ["int a[4] = {1.5, 2.5};", "double a[2] = {1.5, 2.5, 3.5, 4.5};", "double a[4] = {1.5, 2.5, 3.5, 4.5};"], 2,
        "double مناسب للكسور ، والحجم بكفي الأربع قيم",
        "افحص نوع القيم وعدد الخانات مع بعض"
      ],
      [
        "أي تعريف حجمه معروف قبل التشغيل؟", "",
        ["const int n = 4;\nint a[n] = {};", "int a[0] = {};", "int n;\ncin >> n;\nint a[n];"], 0,
        "هون n ثابت وقيمته 4 من البداية",
        "دور على حجم موجب بنعرفه من الكود نفسه"
      ],
      [
        "شو لازم تعمل قبل الطباعة؟", "int a[3];\ncout << a[1];",
        ["غيّر index لـ 3", "اعطي a[1] قيمة", "زيد حجم الأراي"], 1,
        "الخانة موجودة بس عرّفنا الأراي جوّا الدالة بدون قيم",
        "الـ index هون جوّا الحدود ، افحص القيمة نفسها"
      ],
      [
        "أي تعبير صح لآخر خلية بالجدول؟", "int a[2][3] = {{1, 2, 3}, {4, 5, 6}};",
        ["a[2][2]", "a[1][3]", "a[1][2]"], 2,
        "آخر صف رقمه 1 وآخر عمود رقمه 2",
        "اطرح واحد من كل حجم عشان تعرف آخر رقم"
      ],
      [
        "أي سطر لازم ينحط بدل السطر الأخير حتى يكتمل التبديل؟", "int a[] = {3, 8};\nint temp = a[0];\na[0] = a[1];\na[1] = a[0];",
        ["a[1] = temp;", "temp = a[1];", "a[0] = temp;"], 0,
        "القيمة الأصلية للأولى محفوظة بـ temp وبنحطها بالثانية",
        "وين خزّنا الرقم 3 قبل ما نعدّل أول خانة؟"
      ]
    ]
  },
  {
    name: "شو الـ Output؟",
    description: "اختار شو رح يطبع الكود ، وانتبه إنه مرات الكود فيه خطأ أو بطلب خانة برا الأراي",
    questions: [
      [
        "شو بطبع؟", "int a[] = {10, 20, 30};\ncout << a[1];",
        ["10", "20", "30"], 1,
        "الخانة رقم 1 هي الثانية وفيها 20",
        "بلش العد من صفر"
      ],
      [
        "شو بطبع؟", "int a[4] = {5};\ncout << a[0] << ' ' << a[3];",
        ["5 5", "0 5", "5 0"], 2,
        "أول خانة فيها 5 وباقي الخانات صفر",
        "الأقواس المعقوفة بتكمّل الخانات الباقية بأصفار"
      ],
      [
        "شو بطبع؟", "int a[2] = {5, 7, 9};\ncout << a[1];",
        ["خطأ ترجمة", "7", "9"], 0,
        "البرنامج ما بترجم لأنه في ثلاث قيم لخانتين",
        "افحص التعريف قبل سطر الطباعة"
      ],
      [
        "شو بطبع؟", "int a[] = {2, 4, 6};\nint i = 2;\ncout << a[i - 1];",
        ["2", "4", "6"], 1,
        "قيمة i - 1 هي 1 ، والخانة رقم 1 فيها 4",
        "احسب اللي بين الأقواس أول"
      ],
      [
        "شو بطبع؟", "int a[] = {5, 10, 15};\na[2] = a[0];\ncout << a[0] << ' ' << a[2];",
        ["5 15", "15 5", "5 5"], 2,
        "نسخنا 5 للخانة الثالثة والأولى ضلّت زي ما هي",
        "شوف أي خانة موجودة عيسار المساواة"
      ],
      [
        "شو بصير هون؟", "int a[] = {2, 4, 6};\ncout << a[3];",
        ["ما في ناتج مضمون", "بطبع 0", "بطبع 6"], 0,
        "الخانة رقم 3 برا الأراي ، آخر خانة رقمها 2",
        "قارن رقم الخانة بآخر index مسموح"
      ],
      [
        "شو بطبع؟", "int a[] = {2, 4, 6, 8};\nint sum = 0;\nfor (int i = 1; i < 4; i += 2) {\n    sum += a[i];\n}\ncout << sum;",
        ["8", "12", "20"], 1,
        "قرأنا الخانتين 1 و3 ، يعني جمعنا 4 و8",
        "اكتب أرقام الخانات اللي بتزورها الحلقة"
      ],
      [
        "شو بطبع؟", "int a[2][3] = {{4, 7, 9}, {2, 5, 8}};\ncout << a[0][2] + a[1][0];",
        ["9", "12", "11"], 2,
        "جمعنا 9 من الصف الأول و2 من الصف الثاني",
        "حدد الصف والعمود قبل ما تجمع"
      ],
      [
        "شو بطبع؟", "int a[] = {2, 5, 7};\ncout << a[0] << a[1];",
        ["25", "2 5", "7"], 0,
        "طبع 2 وبعدها 5 بدون مسافة بينهم",
        "cout ما بضيف مسافة بين القيم لحاله"
      ],
      [
        "شو بطبع؟", "int a[2][3] = {{5}, {2, 4}};\ncout << a[0][1] << ' ' << a[1][2];",
        ["5 4", "0 0", "0 4"], 1,
        "الخانتين ما عطيناهم قيم فالثنتين أخذوا صفر",
        "ارسم الصفين وكمّل كل صف لثلاث خانات"
      ]
    ]
  }
];

function setupPractice() {
  const menu = $("#categories");
  if (!menu) return;

  const questionList = $("#questions");
  const categoryTitle = $("#category-title");
  const scoreBar = $("#score-bar");
  const finalButtons = $$("#final-choices button");
  const storageKey = "array-arcade-practice-v1";
  const solved = new Set();
  const selections = new Map();
  const total = categories.reduce((sum, category) => sum + category.questions.length, 0);
  const number = new Intl.NumberFormat("ar", { numberingSystem: "arab" });
  let activeCategory = 0;
  let finalSolved = false;

  const keyFor = (categoryIndex, questionIndex) => `${categoryIndex}:${questionIndex}`;
  const validKeys = new Set(categories.flatMap((category, categoryIndex) =>
    category.questions.map((_, questionIndex) => keyFor(categoryIndex, questionIndex))
  ));

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");

    if (Array.isArray(saved?.solved)) {
      saved.solved.filter((key) => validKeys.has(key)).forEach((key) => solved.add(key));
    }

    finalSolved = solved.size === total && saved?.finalSolved === true;
  } catch {
    // التدريب بضل شغال إذا المتصفح منع التخزين
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        solved: [...solved],
        finalSolved
      }));
    } catch {
      // التقدم بضل موجود طول ما الصفحة مفتوحة
    }
  }

  const categoryButtons = categories.map((category, index) => {
    const button = make("button", "category");
    const count = make("small");
    button.type = "button";
    button.append(make("strong", "", category.name), count);
    button.addEventListener("click", () => showCategory(index));
    menu.append(button);
    return { button, count };
  });

  function solvedCount(categoryIndex) {
    return categories[categoryIndex].questions.filter(
      (_, index) => solved.has(keyFor(categoryIndex, index))
    ).length;
  }

  function updateProgress() {
    categoryButtons.forEach(({ button, count }, index) => {
      count.textContent = `${number.format(solvedCount(index))} من ${number.format(categories[index].questions.length)}`;
      button.setAttribute("aria-pressed", String(index === activeCategory));
    });

    const currentCount = solvedCount(activeCategory);
    const currentTotal = categories[activeCategory].questions.length;
    scoreBar.max = currentTotal;
    scoreBar.value = currentCount;
    $("#score-text").textContent = `${number.format(currentCount)} من ${number.format(currentTotal)} صح`;

    const unlocked = solved.size === total;
    $("#final-content").hidden = !unlocked;
    $("#final-lock").hidden = unlocked;
    $("#final-lock").textContent =
      `حليت ${number.format(solved.size)} من ${number.format(total)} ، حل الباقي عشان يفتح التحدي`;
    $("#reward").hidden = !finalSolved;
  }

  function renderQuestion(question, index) {
    const [title, source, options, correct, explanation, hint] = question;
    const key = keyFor(activeCategory, index);
    const card = make("article", "question");
    const heading = make("h3", "", title);
    const choices = make("div", "choices");
    const feedback = make("p", "feedback");

    heading.id = `question-${index + 1}`;
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-labelledby", heading.id);
    feedback.setAttribute("role", "status");
    card.append(make("p", "label", `سؤال ${number.format(index + 1)}`), heading);

    if (source) {
      const pre = make("pre");
      pre.dir = "ltr";
      pre.append(make("code", "", source));
      card.append(pre);
    }

    const buttons = options.map((option, choiceIndex) => {
      const button = make("button", "choice");
      const letter = make("span", "letter", "ABC"[choiceIndex]);
      const arabic = /\p{Script=Arabic}/u.test(option);
      const text = make(arabic ? "span" : "code", "", option);

      button.type = "button";
      text.dir = arabic ? "rtl" : "ltr";
      letter.setAttribute("aria-hidden", "true");
      button.append(letter, text);
      button.addEventListener("click", () => {
        selections.set(key, choiceIndex);

        if (choiceIndex === correct) {
          solved.add(key);
          save();
        }

        paintAnswer();
        updateProgress();
      });

      choices.append(button);
      return button;
    });

    function paintAnswer() {
      const chosen = selections.get(key) ?? (solved.has(key) ? correct : undefined);

      buttons.forEach((button, choiceIndex) => {
        const selected = chosen === choiceIndex;
        button.setAttribute("aria-pressed", String(selected));
        button.classList.toggle("correct", selected && choiceIndex === correct);
        button.classList.toggle("incorrect", selected && choiceIndex !== correct);
      });

      if (chosen === undefined) {
        feedback.textContent = "";
      } else {
        feedback.textContent = chosen === correct ? `صح ، ${explanation}` : `جرّب هيك ، ${hint}`;
      }
    }

    paintAnswer();
    card.append(choices, feedback);
    return card;
  }

  function showCategory(index, moveFocus = true) {
    activeCategory = index;
    const category = categories[index];
    categoryTitle.textContent = category.name;
    $("#category-description").textContent = category.description;
    questionList.replaceChildren(...category.questions.map(renderQuestion));
    updateProgress();
    if (moveFocus) categoryTitle.focus();
  }

  function paintFinal(selectedValue) {
    finalButtons.forEach((button) => {
      const selected = button.dataset.value === selectedValue;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("correct", selected && selectedValue === "10");
      button.classList.toggle("incorrect", selected && selectedValue !== "10");
    });
  }

  finalButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (finalSolved) return;

      const selectedValue = button.dataset.value;
      finalSolved = selectedValue === "10";
      paintFinal(selectedValue);

      $("#final-note").textContent = finalSolved
        ? "صح ، الخانة الثانية صارت 11 ، و11 + 9 + 10 بتساوي 30"
        : "احسب قيمة الخانة الثانية بعد التعديل ، وبعدين شوف قديش ناقص المجموع عشان يوصل 30";

      if (finalSolved) save();
      updateProgress();
    });
  });

  if (finalSolved) paintFinal("10");
  showCategory(0, false);
}

function setupBackTop() {
  const link = $("#back-top");
  const start = $("#start");

  function update() {
    link.hidden = window.scrollY < 320;
  }

  link.addEventListener("click", () => start.focus({ preventScroll: true }));
  window.addEventListener("scroll", update, { passive: true });
  update();
}

setupMemory();
setupMatrix();
setupPractice();
setupBackTop();