/**
 * LearnNepal — Global Search & Command Palette
 * Accessible instant search across all Grades, Subjects, Chapters & Question Banks
 */
(function () {
    const searchDb = [
        // Navigation
        { name: "Home — LearnNepal", desc: "NEB & SEE study archive homepage", url: "index.html", cat: "Navigation", icon: "globe" },
        { name: "All Courses Directory", desc: "Explore Class 8, 10 (SEE), 11 & 12 subjects and notes", url: "pages/courses.html", cat: "Navigation", icon: "globe" },
        { name: "Video Lessons & YouTube Playlists (@OfficialLearnNepal)", desc: "Class 10 Economics (Unit 1–5) & Class 10 Account full 2083 video playlists", url: "pages/videos/index.html", cat: "YouTube Videos", icon: "chart" },
        { name: "Class 10 Economics Unit 5 Ch 3: पर्यटन उद्योग (Tourism) Video (2083)", desc: "Complete SEE 2083 Class 10 Economics Paryatan Udhyog all exercise solution video", url: "pages/videos/index.html?v=KalwdJRS53w", cat: "YouTube Videos", icon: "chart" },
        { name: "Class 10 Economics Unit 5 Ch 2: उद्योग (Industry) Exercise Video (2083)", desc: "Complete SEE 2083 Class 10 Economics Lesson 5.2 Industry exercise solution video", url: "pages/videos/index.html?v=oj_pIfRRZ3I", cat: "YouTube Videos", icon: "chart" },
        { name: "Class 10 Account Ch 5: व्यावसायिक लेखा (Business Accounting Video)", desc: "SEE 2083 Business Accounting complete exercise solution video lesson", url: "pages/videos/index.html?v=LDxj9RebdeE", cat: "YouTube Videos", icon: "chart" },
        { name: "Class 10 Economics Unit 1 All Chapters Video Solution (2083)", desc: "Combined Unit 1 complete video walkthrough for SEE Economics", url: "pages/videos/index.html?v=jzj0yDB-yEk", cat: "YouTube Videos", icon: "chart" },
        { name: "Class 10 Economics Full YouTube Playlist (PLExWi2B7dUMA)", desc: "Complete New Course 2083 Class 10 Economics exercise solution playlist", url: "pages/videos/index.html#playlists", cat: "YouTube Videos", icon: "chart" },
        { name: "Class 10 Account Full YouTube Playlist (PLY13vEFWjDpA)", desc: "Complete SEE Class 10 Account Business Accounting & exercise playlist", url: "pages/videos/index.html#playlists", cat: "YouTube Videos", icon: "chart" },
        { name: "Question Bank Portal", desc: "Solved past board papers for Class 10 (SEE), 11 & 12 (NEB)", url: "pages/question-bank/index.html", cat: "Navigation", icon: "quiz" },
        { name: "About LearnNepal", desc: "Our educational mission and curriculum structure", url: "about.html", cat: "Navigation", icon: "book" },
        { name: "Contact Support", desc: "Request notes, report errors, or connect with us", url: "contact.html", cat: "Navigation", icon: "mail" },
        { name: "Privacy Policy", desc: "Zero tracking & local browser storage notice", url: "privacy.html", cat: "Navigation", icon: "book" },

        // Grade 8
        { name: "Class 8 Social Studies (सामाजिक अध्ययन)", desc: "हामी र हाम्रो समाज, मानव मूल्यमान्यता, नागरिक चेतना (९ एकाइ)", url: "pages/class-8/social/index.html", cat: "Class 8 (BLE)", icon: "globe" },
        { name: "Class 8 Social: विकास र नेपाल (Unit 1 Ch 1)", desc: "विकास र नेपाल सम्पूर्ण अभ्यास, क्रियाकलाप र प्रश्नोत्तर", url: "pages/class-8/social/unit-1-chapter-1.html", cat: "Class 8 (BLE)", icon: "notes" },
        { name: "Class 8 Social: विकासका पूर्वाधार (Unit 1 Ch 2)", desc: "शिक्षा, स्वास्थ्य, यातायात, सञ्चार र ऊर्जा", url: "pages/class-8/social/unit-1-chapter-2.html", cat: "Class 8 (BLE)", icon: "notes" },
        { name: "Class 8 Social: सङ्घीय राज्यको अवधारणा (Unit 1 Ch 3)", desc: "सङ्घीय शासन प्रणाली र अभ्यास प्रश्नोत्तर", url: "pages/class-8/social/unit-1-chapter-3.html", cat: "Class 8 (BLE)", icon: "notes" },
        { name: "Class 8 Social: स्थानीय, प्रादेशिक र सङ्घीय सरकार (Unit 1 Ch 4)", desc: "नेपालका तीन तहका सरकार र कार्यहरू", url: "pages/class-8/social/unit-1-chapter-4.html", cat: "Class 8 (BLE)", icon: "notes" },
        { name: "Class 8 Social: मेरो प्रदेश (Unit 1 Ch 5)", desc: "नेपालका सात प्रदेशको परिचय र विशेषताहरू", url: "pages/class-8/social/unit-1-chapter-5.html", cat: "Class 8 (BLE)", icon: "notes" },

        // Grade 10 (SEE)
        { name: "Class 10 Optional Mathematics (Book Solutions)", desc: "Step-by-step worked book solutions — Functions, Polynomials, LP, Surds (EN/NE) & Trigonometry", url: "pages/class-10/opt-math/index.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 1.1: Composite Functions", desc: "Complete 11 solved questions with arrow mapping diagrams and derivations", url: "pages/class-10/opt-math/exercise-1-1.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 1.2: Inverse Functions", desc: "Complete 7 solved questions (Q1 A–E to Q7) with mapping diagrams & proofs", url: "pages/class-10/opt-math/exercise-1-2.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 2.1: Remainder Theorem", desc: "Polynomial division and Remainder Theorem step-by-step solutions", url: "pages/class-10/opt-math/exercise-2-1.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 2.2: Factor Theorem", desc: "Factor Theorem proofs, unknown constants, and polynomial factorization", url: "pages/class-10/opt-math/exercise-2-2.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 2.3: Rational Root Theorem", desc: "Solving cubic and higher-degree polynomial equations using Rational Root Theorem", url: "pages/class-10/opt-math/exercise-2-3.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 3: Linear Programming", desc: "Linear inequalities, feasible region graphs, corner points, and optimization", url: "pages/class-10/opt-math/exercise-3.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 5.1: Surds (सर्ड)", desc: "Bilingual (EN + नेपाली) step-by-step solutions to equations involving surds & radicals", url: "pages/class-10/opt-math/exercise-5-1.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 7.1: Compound Angles", desc: "15 solved questions & identities for sin(A±B), cos(A±B) and tan(A±B)", url: "pages/class-10/opt-math/exercise-7-1.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Class 10 Opt. Math Ex. 7.2: Multiple Angles", desc: "22 solved questions covering 2A, 3A identities, MCQs, and trigonometric proofs", url: "pages/class-10/opt-math/exercise-7-2.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "Model Set 3 — Optional Mathematics (Updated 2083)", desc: "SEE Optional Mathematics 55 Model Sets Set 3 — 27 bilingual questions, SVG diagrams & solutions", url: "pages/class-10/question-bank/opt-math/index.html?set=3", cat: "SEE Question Bank", icon: "math" },
        { name: "Model Set 4 — Optional Mathematics (Updated 2083)", desc: "SEE Optional Mathematics 55 Model Sets Set 4 — 27 bilingual questions, 15 SVG diagrams & solutions", url: "pages/class-10/question-bank/opt-math/index.html?set=4", cat: "SEE Question Bank", icon: "math" },
        { name: "Model Set 5 — Optional Mathematics (Updated 2083)", desc: "SEE Optional Mathematics 55 Model Sets Set 5 — 27 bilingual questions, 15 SVG diagrams & solutions", url: "pages/class-10/question-bank/opt-math/index.html?set=5", cat: "SEE Question Bank", icon: "math" },
        { name: "Class 10 Social Studies (सामाजिक अध्ययन)", desc: "SEE पाठ्यक्रम — १० एकाइ र ७४ पाठहरूको विवरण", url: "pages/class-10/social/index.html", cat: "Class 10 (SEE)", icon: "globe" },

        // Class 10 Economics (All 16 Chapters)
        { name: "Class 10 Economics Index (अर्थशास्त्र)", desc: "CDC पाठ्यक्रम — ६ एकाइ र १६ पाठका पूर्ण नोट र समाधान", url: "pages/class-10/economics/index.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 1 Ch 1: अर्थव्यवस्था (Economy)", desc: "पुँजीवादी, समाजवादी र मिश्रित अर्थव्यवस्थाका २१ प्रश्नोत्तर समाधान", url: "pages/class-10/economics/unit-1-chapter-1.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 1 Ch 2: दुर्लभता, छनोट र अवसर लागत", desc: "Scarcity, Choice, Opportunity Cost & Resource Allocation", url: "pages/class-10/economics/unit-1-chapter-2.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 1 Ch 3: समष्टिगत आर्थिक चर", desc: "GDP, GNP, PCI र समष्टिगत आर्थिक अवधारणा", url: "pages/class-10/economics/unit-1-chapter-3.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 2 Ch 1: आय र आय वक्ररेखाहरू", desc: "TR, AR र MR को अवधारणा तथा रेखाचित्र विश्लेषण", url: "pages/class-10/economics/unit-2-chapter-1.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 2 Ch 2: लागत र लागत वक्ररेखाहरू", desc: "TC, TFC, TVC, AC, AFC, AVC र MC लागत वक्ररेखाहरू", url: "pages/class-10/economics/unit-2-chapter-2.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 2 Ch 3: बजार संरचना र मूल्य निर्धारण", desc: "पूर्ण प्रतिस्पर्धा र एकाधिकार बजारमा मूल्य निर्धारण", url: "pages/class-10/economics/unit-2-chapter-3.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 2 Ch 4: साधनको मूल्य निर्धारण सिद्धान्त", desc: "ज्याला, लगान, ब्याज र नाफा (Wages, Rent, Interest & Profit)", url: "pages/class-10/economics/unit-2-chapter-4.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 3 Ch 1: सरकारी वित्त (Public Finance)", desc: "सरकारी आय, सरकारी खर्च, कर प्रणाली र बजेट", url: "pages/class-10/economics/unit-3-chapter-1.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 3 Ch 2: अन्तर्राष्ट्रिय व्यापार", desc: "आन्तरिक र बाह्य व्यापार, फाइदा तथा व्यापार सन्तुलन", url: "pages/class-10/economics/unit-3-chapter-2.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 4 Ch 1: विकास अर्थशास्त्र", desc: "आर्थिक वृद्धि र आर्थिक विकासका सूचक र विशेषता", url: "pages/class-10/economics/unit-4-chapter-1.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 5 Ch 1: नेपालमा कृषि (Agriculture)", desc: "नेपाली कृषिको विशेषता, महत्त्व र समस्या समाधान", url: "pages/class-10/economics/unit-5-chapter-1.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 5 Ch 2: नेपालमा उद्योग (Industry)", desc: "साना, घरेलु तथा मझौला उद्योग र औद्योगिकीकरण", url: "pages/class-10/economics/unit-5-chapter-2.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 5 Ch 3: पर्यटन उद्योग (Tourism)", desc: "नेपालमा पर्यटन विकासका सम्भावना र चुनौतीहरू", url: "pages/class-10/economics/unit-5-chapter-3.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 5 Ch 4: वैदेशिक रोजगारी (Foreign Employment)", desc: "विप्रेषण (Remittance), फाइदा र वैदेशिक रोजगारीका चुनौती", url: "pages/class-10/economics/unit-5-chapter-4.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 6 Ch 1: तथ्याङ्कको प्रस्तुतीकरण", desc: "तालिका, स्तम्भचित्र र वृत्तचित्र (Bar Diagram & Pie Chart)", url: "pages/class-10/economics/unit-6-chapter-1.html", cat: "Class 10 Economics", icon: "chart" },
        { name: "Economics Unit 6 Ch 2: केन्द्रीय प्रविधिका मापहरू", desc: "मध्यक (Mean), मध्यिका (Median) र बहुलक (Mode) समाधान", url: "pages/class-10/economics/unit-6-chapter-2.html", cat: "Class 10 Economics", icon: "chart" },

        // Grade 11 (NEB)
        { name: "Class 11 English", desc: "Language development, literature syllabus & grammar overview", url: "pages/class-11/english.html", cat: "Class 11 (NEB)", icon: "book" },
        { name: "Class 11 Nepali (अनिवार्य नेपाली)", desc: "गद्य, पद्य, नाटक र व्याकरण पाठ्यक्रम तथा अध्ययन तालिका", url: "pages/class-11/nepali.html", cat: "Class 11 (NEB)", icon: "nepali" },
        { name: "Class 11 Computer Science Syllabus", desc: "Computer System, Number System, Boolean Logic, C & Web Tech", url: "pages/class-11/computer/c11_computer_syllabus.html", cat: "Class 11 (NEB)", icon: "code" },
        { name: "Class 11 CS Unit 1: Computer System", desc: "Architecture, CPU, Memory, Input/Output & Bus concepts", url: "pages/class-11/computer/c11_computer_chapter_1.html", cat: "Class 11 (NEB)", icon: "code" },
        { name: "Class 11 CS Unit 2: Number System & Logic", desc: "Binary, Octal, Hexadecimal conversions & Logic Gates", url: "pages/class-11/computer/c11_computer_chapter_2.html", cat: "Class 11 (NEB)", icon: "code" },

        // Grade 12 (NEB)
        { name: "Class 12 English Syllabus", desc: "Complete NEB Grade 12 English Language & Literature Units", url: "pages/class-12/english/c12_english_syllabus.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "Class 12 English: 2083 Model Solutions", desc: "Full solved NEB Grade 12 English model paper", url: "pages/class-12/english/c12_english_2083_solutions.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "Class 12 English: Unit 1 Critical Thinking", desc: "Language Development Unit 1 summary & exercises", url: "pages/class-12/english/c12_english_unit_1.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "Neighbours — Tim Winton (Class 12 Story 1)", desc: "Complete summary, themes & NEB Q&A", url: "pages/class-12/english/c12_english_story_1.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "A Respectable Woman — Kate Chopin (Story 2)", desc: "Complete summary, character analysis & NEB Q&A", url: "pages/class-12/english/c12_english_story_2.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "A Devoted Son — Anita Desai (Story 3)", desc: "Plot summary, character analysis & NEB Q&A", url: "pages/class-12/english/c12_english_story_3.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "The Treasure in the Forest — H.G. Wells (Story 4)", desc: "Summary, symbolism & NEB Q&A", url: "pages/class-12/english/c12_english_story_4.html", cat: "Class 12 (NEB)", icon: "book" },
        { name: "Class 12 Nepali (अनिवार्य नेपाली)", desc: "गद्य, पद्य, व्याकरण र साहित्यिक पाठहरू", url: "pages/class-12/nepali.html", cat: "Class 12 (NEB)", icon: "nepali" },
        { name: "Class 12 Nepali Ch 1: आमाको सपना", desc: "गोपालप्रसाद रिमाल — कविता व्याख्या, शब्दभण्डार र प्रश्नोत्तर", url: "pages/class-12/nepali/c12_nepali_chapter_1.html", cat: "Class 12 (NEB)", icon: "nepali" },
        { name: "Class 12 Nepali Ch 9: गोर्खे (Gorkhe)", desc: "कथा सारांश, शब्दभण्डार र अभ्यास प्रश्नोत्तर", url: "pages/class-12/nepali/c12_nepali_chapter_9.html", cat: "Class 12 (NEB)", icon: "nepali" },
        { name: "Class 12 Computer Science Syllabus", desc: "DBMS, Networking, Web Tech II, C Programming, OOP & ICT", url: "pages/class-12/computer/c12_computer_syllabus.html", cat: "Class 12 (NEB)", icon: "code" },
        { name: "Class 12 CS Unit 1: DBMS & SQL", desc: "Database models, Normalization (1NF–3NF), ER Diagrams & SQL", url: "pages/class-12/computer/c12_computer_chapter_1.html", cat: "Class 12 (NEB)", icon: "code" },
        { name: "Class 12 CS Unit 2: Networking & Communication", desc: "OSI model, topologies, transmission media & protocols", url: "pages/class-12/computer/c12_computer_chapter_2.html", cat: "Class 12 (NEB)", icon: "code" },

        // Question Banks
        { name: "Class 8 Question Bank", desc: "CDC Class 8 Compulsory Math, Science, Social Studies, English & Nepali", url: "pages/class-8/question-bank/index.html", cat: "Question Bank", icon: "quiz" },
        { name: "Class 10 (SEE) Question Bank", desc: "SEE Compulsory Math (55 Sets), Opt. Math (55 Sets), English & Bilingual Science", url: "pages/class-10/question-bank/index.html", cat: "Question Bank", icon: "quiz" },
        { name: "SEE Compulsory Mathematics (55 Solved Sets)", desc: "55 complete bilingual (नेपाली + EN) SEE papers including Bagmati 2080, 7 provinces & CDC models", url: "pages/class-10/question-bank/compulsory-math/index.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "SEE 2080 Bagmati Province Compulsory Math (Set 01)", desc: "All 18 questions (Sets, Interest, Pyramid, Solids, Statistics, Probability) solved step-by-step", url: "pages/class-10/question-bank/compulsory-math/index.html?set=1", cat: "Class 10 (SEE)", icon: "math" },
        { name: "SEE Optional Mathematics (55 Solved Sets)", desc: "55 complete Opt. Math sets including Updated 2083 Model Set 1: Algebra, Trig, Matrices, Vectors & LP", url: "pages/class-10/question-bank/opt-math/index.html", cat: "Class 10 (SEE)", icon: "math" },
        { name: "SEE Opt. Math Model Set 1 (Updated 2083 — Bilingual)", desc: "27 solved questions (Groups A–C) by Dr. Bed Prasad Dhakal with नेपाली & English step-by-step solutions", url: "pages/class-10/question-bank/opt-math/index.html?set=1", cat: "Class 10 (SEE)", icon: "math" },
        { name: "SEE Opt. Math Model Set 2 (Updated 2083 — Bilingual)", desc: "27 solved questions (Groups A–C) covering Matrices, LP, Polynomials, Trigonometry, Circle, Vectors & Statistics", url: "pages/class-10/question-bank/opt-math/index.html?set=2", cat: "Class 10 (SEE)", icon: "math" },
        { name: "SEE English Question Bank (All 7 Provinces)", desc: "Solved past board papers filtered by province, year & group", url: "pages/class-10/question-bank/english/index.html", cat: "Question Bank", icon: "quiz" },
        { name: "SEE Science & Technology Question Bank", desc: "Bilingual (EN/नेपाली) past board papers with chapter filters", url: "pages/class-10/question-bank/science/index.html", cat: "Question Bank", icon: "quiz" },
        { name: "Class 12 (NEB) Question Bank", desc: "Computer Science, English & Nepali solved board papers", url: "pages/class-12/question-bank/index.html", cat: "Question Bank", icon: "quiz" },
        { name: "Class 12 Computer Science Question Bank", desc: "DBMS, Networking, C, OOP & Web Tech with interactive MCQs", url: "pages/class-12/question-bank/computer/index.html", cat: "Question Bank", icon: "code" },
        { name: "Class 12 English Question Bank", desc: "Comprehension, Literature, Grammar & Composition solutions", url: "pages/class-12/question-bank/english/index.html", cat: "Question Bank", icon: "book" },
        { name: "Class 12 Nepali Question Bank", desc: "कक्षा १२ नेपाली विगतका बोर्ड परीक्षा प्रश्नोत्तर", url: "pages/class-12/question-bank/nepali/index.html", cat: "Question Bank", icon: "nepali" }
    ];

    let activeIndex = 0;
    let filteredItems = [];

    function getPathPrefix() {
        const path = window.location.pathname.replace(/\\/g, '/');
        const parts = path.split('/');
        const pagesPos = parts.indexOf('pages');
        if (pagesPos === -1) return "";
        const depth = parts.length - pagesPos - 1;
        return "../".repeat(depth);
    }

    const prefix = getPathPrefix();
    searchDb.forEach(item => {
        item.resolvedUrl = prefix + item.url;
    });

    function injectPalette() {
        if (document.getElementById('cmd-palette')) return;

        const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
        const modHint = isMac ? 'Cmd K' : 'Ctrl K';
        document.querySelectorAll('.search-trigger kbd').forEach(k => {
            k.textContent = modHint;
        });

        const paletteHtml = `
            <div class="cmd-palette" id="cmd-palette" role="dialog" aria-modal="true" aria-label="Search LearnNepal">
                <div class="cmd-palette-overlay" id="cmd-overlay"></div>
                <div class="cmd-palette-modal">
                    <div class="cmd-palette-header">
                        <svg class="cmd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        <input type="text" id="cmd-search-input" placeholder="Search classes, chapters, economics, DBMS, Nepali..." autocomplete="off" aria-label="Search notes and chapters">
                        <button type="button" class="cmd-esc-badge" id="cmd-esc-btn" aria-label="Close search">ESC</button>
                    </div>
                    <div class="cmd-palette-results" id="cmd-results" role="listbox"></div>
                    <div class="cmd-palette-footer">
                        <span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> Navigate &middot; <kbd>Enter</kbd> Open &middot; <kbd>${modHint}</kbd> Toggle</span>
                        <span>${searchDb.length} indexed resources</span>
                    </div>
                </div>
            </div>
        `;

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = paletteHtml;
        document.body.appendChild(tempDiv.firstElementChild);
    }

    injectPalette();

    const palette = document.getElementById('cmd-palette');
    const overlay = document.getElementById('cmd-overlay');
    const escBtn = document.getElementById('cmd-esc-btn');
    const input = document.getElementById('cmd-search-input');
    const resultsContainer = document.getElementById('cmd-results');

    function closeMobileNavIfOpen() {
        const navMenu = document.querySelector('.nav-menu.active');
        const mobileToggle = document.querySelector('.mobile-toggle.active');
        if (navMenu) navMenu.classList.remove('active');
        if (mobileToggle) {
            mobileToggle.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
        }
        document.body.classList.remove('nav-open');
    }

    function openPalette() {
        closeMobileNavIfOpen();
        palette.classList.add('active');
        document.body.classList.add('cmd-open');
        input.value = "";
        renderResults("");
        setTimeout(() => input.focus(), 40);
    }

    function closePalette() {
        palette.classList.remove('active');
        document.body.classList.remove('cmd-open');
        input.blur();
    }

    window.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            palette.classList.contains('active') ? closePalette() : openPalette();
        } else if (e.key === 'Escape' && palette.classList.contains('active')) {
            closePalette();
        }
    });

    if (overlay) overlay.addEventListener('click', closePalette);
    if (escBtn) escBtn.addEventListener('click', closePalette);

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Highlight matched query tokens on raw text before HTML escaping
    function highlightText(text, query) {
        const raw = String(text || '');
        if (!query) return escapeHtml(raw);
        const tokens = Array.from(new Set(query.trim().split(/\s+/).filter(Boolean)))
            .sort((a, b) => b.length - a.length)
            .map(t => t.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
        if (!tokens.length) return escapeHtml(raw);
        const reg = new RegExp(`(${tokens.join('|')})`, 'gi');
        const parts = raw.split(reg);
        return parts.map((part, idx) =>
            idx % 2 === 1
                ? `<mark class="search-highlight">${escapeHtml(part)}</mark>`
                : escapeHtml(part)
        ).join('');
    }

    function getRecentSearches() {
        try {
            const raw = localStorage.getItem('learnnepal_recent_searches');
            if (!raw) return [];
            const items = JSON.parse(raw);
            return Array.isArray(items) ? items.slice(0, 4) : [];
        } catch (e) { return []; }
    }

    function saveRecentSearch(item) {
        try {
            let recents = getRecentSearches();
            recents = recents.filter(r => r.url !== item.url);
            recents.unshift(item);
            localStorage.setItem('learnnepal_recent_searches', JSON.stringify(recents.slice(0, 4)));
        } catch (e) { /* ignore */ }
    }

    function getIconSvg(type) {
        switch (type) {
            case 'nepali':
                return `<span class="cmd-icon-letter" style="font-family: var(--font-devanagari); font-weight: 800; color: var(--primary); font-size: 1.05rem;">ने</span>`;
            case 'code':
                return `<svg width="16" height="16" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;
            case 'quiz':
                return `<svg width="16" height="16" fill="none" stroke="var(--secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`;
            case 'math':
                return `<svg width="16" height="16" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7v13"/><path d="M15 7v13"/><path d="M4 20h16"/></svg>`;
            case 'notes':
                return `<svg width="16" height="16" fill="none" stroke="var(--secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`;
            case 'book':
                return `<svg width="16" height="16" fill="none" stroke="var(--crimson)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`;
            case 'chart':
                return `<svg width="16" height="16" fill="none" stroke="var(--secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`;
            default:
                return `<svg width="16" height="16" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/></svg>`;
        }
    }

    function renderResults(query) {
        resultsContainer.innerHTML = "";
        const rawQuery = query.trim();
        const qLower = rawQuery.toLowerCase();

        let isRecentCount = 0;
        if (qLower === "") {
            const recents = getRecentSearches();
            if (recents.length > 0) {
                const validRecents = recents.filter(r => searchDb.some(s => s.url === r.url));
                validRecents.forEach(item => { item.resolvedUrl = prefix + item.url; });
                filteredItems = [
                    ...validRecents,
                    ...searchDb.filter(s => !validRecents.some(r => r.url === s.url)).slice(0, 10)
                ];
                isRecentCount = validRecents.length;
            } else {
                filteredItems = searchDb.slice(0, 12);
            }
        } else {
            const tokens = qLower.split(/\s+/).filter(Boolean);
            filteredItems = searchDb.filter(item => {
                const haystack = `${item.name} ${item.desc} ${item.cat}`.toLowerCase();
                return tokens.every(tok => haystack.includes(tok));
            });
        }

        if (filteredItems.length === 0) {
            resultsContainer.innerHTML = `<div class="cmd-no-results">No matches for &ldquo;${escapeHtml(rawQuery)}&rdquo; &mdash; try &ldquo;English&rdquo;, &ldquo;DBMS&rdquo;, &ldquo;Economics&rdquo;, or &ldquo;Question Bank&rdquo;.</div>`;
            return;
        }

        activeIndex = 0;
        let currentGroup = "";
        let html = "";

        filteredItems.forEach((item, idx) => {
            const itemCat = (isRecentCount && idx < isRecentCount) ? "Recent Searches" : item.cat;
            if (itemCat !== currentGroup) {
                currentGroup = itemCat;
                html += `<div class="cmd-group-title">${escapeHtml(currentGroup)}</div>`;
            }

            const displayName = highlightText(item.name, rawQuery);
            const displayDesc = highlightText(item.desc, rawQuery);

            html += `
                <a href="${item.resolvedUrl}" class="cmd-item ${idx === activeIndex ? 'selected' : ''}" role="option" aria-selected="${idx === activeIndex}" data-index="${idx}">
                     <div class="cmd-item-icon">${getIconSvg(item.icon)}</div>
                     <div class="cmd-item-body">
                         <span class="cmd-item-name">${displayName}</span>
                         <span class="cmd-item-desc">${displayDesc}</span>
                     </div>
                </a>
            `;
        });

        resultsContainer.innerHTML = html;

        resultsContainer.querySelectorAll('.cmd-item').forEach(el => {
            el.addEventListener('click', function () {
                const idx = parseInt(el.dataset.index, 10);
                const selectedItem = filteredItems[idx];
                if (selectedItem) {
                    saveRecentSearch({ name: selectedItem.name, desc: selectedItem.desc, url: selectedItem.url, cat: selectedItem.cat, icon: selectedItem.icon });
                }
                closePalette();
            });
        });
    }

    input.addEventListener('input', function () {
        renderResults(input.value);
    });

    input.addEventListener('keydown', function (e) {
        if (filteredItems.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            updateSelection((activeIndex + 1) % filteredItems.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            updateSelection((activeIndex - 1 + filteredItems.length) % filteredItems.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const selectedItem = filteredItems[activeIndex];
            if (selectedItem) {
                saveRecentSearch({ name: selectedItem.name, desc: selectedItem.desc, url: selectedItem.url, cat: selectedItem.cat, icon: selectedItem.icon });
                window.location.href = selectedItem.resolvedUrl;
                closePalette();
            }
        }
    });

    function updateSelection(newIndex) {
        const items = resultsContainer.querySelectorAll('.cmd-item');
        if (items[activeIndex]) {
            items[activeIndex].classList.remove('selected');
            items[activeIndex].setAttribute('aria-selected', 'false');
        }
        activeIndex = newIndex;
        if (items[activeIndex]) {
            items[activeIndex].classList.add('selected');
            items[activeIndex].setAttribute('aria-selected', 'true');
            items[activeIndex].scrollIntoView({ block: 'nearest' });
        }
    }

    window.LearnNepalSearch = { open: openPalette, close: closePalette };

    document.addEventListener('click', function (e) {
        if (e.target.closest('.search-trigger')) {
            e.preventDefault();
            openPalette();
        }
    });
})();
