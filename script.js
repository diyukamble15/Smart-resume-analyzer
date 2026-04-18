/* ============================================
   SMART RESUME ANALYZER
   script.js — All JavaScript Logic
   Final Year Project | BCS Sem VI | SPPU 2025
   ============================================ */


/* =============================================
   1. NAVBAR MOBILE TOGGLE
   ============================================= */
function toggleNav() {
    var menu = document.getElementById('navMenu');
    if (menu) {
        menu.classList.toggle('open');
    }
}


/* =============================================
   2. SKILL TAGS — for build.html
   ============================================= */
var skillTags = [];

function handleTagKey(e) {
    var inp = document.getElementById('tagInput');
    if (!inp) return;
    var val = inp.value.trim().replace(/,/g, '');
    if ((e.key === 'Enter' || e.key === ',') && val !== '') {
        e.preventDefault();
        if (skillTags.indexOf(val) === -1) {
            skillTags.push(val);
            renderTags();
        }
        inp.value = '';
    } else if (e.key === 'Backspace' && inp.value === '' && skillTags.length > 0) {
        skillTags.pop();
        renderTags();
    }
}

function renderTags() {
    var box = document.getElementById('tagsBox');
    if (!box) return;
    box.innerHTML = '';
    for (var i = 0; i < skillTags.length; i++) {
        (function (idx) {
            var t = document.createElement('div');
            t.className = 'tag-item';
            t.innerHTML = skillTags[idx] + ' <span class="tag-x" onclick="removeTag(' + idx + ')">✕</span>';
            box.appendChild(t);
        })(i);
    }
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.id = 'tagInput';
    inp.placeholder = 'Type skill and press Enter...';
    inp.onkeydown = handleTagKey;
    box.appendChild(inp);
}

function removeTag(i) {
    skillTags.splice(i, 1);
    renderTags();
}

function addTag(skill) {
    if (skillTags.indexOf(skill) === -1) {
        skillTags.push(skill);
        renderTags();
    }
}


/* =============================================
   3. CHARACTER COUNT — Career Objective
   ============================================= */
function setupObjCounter() {
    var el = document.getElementById('objective');
    var hint = document.getElementById('objHint');
    if (!el || !hint) return;
    el.addEventListener('input', function () {
        var n = el.value.length;
        hint.textContent = n + ' characters — ' + (n >= 100 ? 'good length!' : 'write at least 100 characters');
        hint.style.color = n >= 100 ? '#22c55e' : '#555580';
    });
}


/* =============================================
   4. COLLECT ALL FORM DATA
   ============================================= */
function collectData() {
    var fields = [
        'name', 'email', 'phone', 'location', 'links', 'objective',
        'degree', 'college', 'university', 'year', 'cgpa', 'hsc', 'ssc',
        'p1title', 'p1tech', 'p1dur', 'p1desc', 'p1link',
        'p2title', 'p2tech', 'p2dur', 'p2desc',
        'expRole', 'expCompany', 'expDur', 'expLoc', 'expDesc',
        'softskills', 'languages', 'certs', 'achievements', 'extra', 'declaration'
    ];
    var data = {};
    for (var i = 0; i < fields.length; i++) {
        var el = document.getElementById(fields[i]);
        data[fields[i]] = el ? el.value : '';
    }
    data.skillTags = skillTags;
    return data;
}


/* =============================================
   5. SAVE DATA TO LOCALSTORAGE
   ============================================= */
function saveData() {
    localStorage.setItem('resumeData', JSON.stringify(collectData()));
    var msg = document.getElementById('saveMsg');
    if (msg) {
        msg.style.display = 'block';
        setTimeout(function () { msg.style.display = 'none'; }, 2500);
    }
}


/* =============================================
   6. SAVE AND GO TO ANALYZE PAGE
   ============================================= */
function saveAndAnalyze() {
    localStorage.setItem('resumeData', JSON.stringify(collectData()));
    window.location.href = 'analyze.html';
}


/* =============================================
   7. CLEAR ALL FORM DATA
   ============================================= */
function clearData() {
    if (!confirm('Clear all resume data? This cannot be undone.')) return;
    localStorage.removeItem('resumeData');
    skillTags = [];
    renderTags();
    var fields = [
        'name', 'email', 'phone', 'location', 'links', 'objective',
        'degree', 'college', 'university', 'year', 'cgpa', 'hsc', 'ssc',
        'p1title', 'p1tech', 'p1dur', 'p1desc', 'p1link',
        'p2title', 'p2tech', 'p2dur', 'p2desc',
        'expRole', 'expCompany', 'expDur', 'expLoc', 'expDesc',
        'softskills', 'languages', 'certs', 'achievements', 'extra', 'declaration'
    ];
    for (var i = 0; i < fields.length; i++) {
        var el = document.getElementById(fields[i]);
        if (el) el.value = '';
    }
}


/* =============================================
   8. LOAD SAVED DATA INTO FORM
   ============================================= */
function loadData() {
    var saved = localStorage.getItem('resumeData');
    if (!saved) return false;
    var d = JSON.parse(saved);
    var fields = Object.keys(d);
    for (var i = 0; i < fields.length; i++) {
        if (fields[i] === 'skillTags') continue;
        var el = document.getElementById(fields[i]);
        if (el) el.value = d[fields[i]] || '';
    }
    if (d.skillTags && d.skillTags.length > 0) {
        skillTags = d.skillTags;
        renderTags();
    }
    return true;
}


/* =============================================
   9. ANALYSIS LOGIC — for analyze.html
   ============================================= */
function runAnalysis() {
    var saved = localStorage.getItem('resumeData');
    var noBox = document.getElementById('noDataBox');
    var aBox = document.getElementById('analysisBox');

    if (!saved) {
        if (noBox) noBox.style.display = 'block';
        if (aBox) aBox.style.display = 'none';
        return;
    }

    if (noBox) noBox.style.display = 'none';
    if (aBox) aBox.style.display = 'block';

    var d = JSON.parse(saved);
    var tags = d.skillTags || [];

    /* --- Calculate section scores --- */
    var S = {};

    S['Personal Info'] = (d.name && d.email && d.phone) ? 100
        : (d.name && (d.email || d.phone)) ? 60
            : d.name ? 30 : 0;

    var oLen = (d.objective || '').length;
    S['Career Objective'] = oLen >= 150 ? 100 : oLen >= 80 ? 75 : oLen >= 30 ? 45 : 0;

    S['Education'] = (d.degree && d.college && d.cgpa) ? 100
        : (d.degree && d.college) ? 75
            : (d.degree || d.college) ? 40 : 0;

    S['Technical Skills'] = tags.length >= 8 ? 100 : tags.length >= 5 ? 70 : tags.length >= 2 ? 40 : 0;

    var pLen = (d.p1desc || '').length;
    S['Projects'] = (d.p1title && pLen >= 100) ? 100
        : (d.p1title && pLen >= 40) ? 70
            : d.p1title ? 40 : 0;

    S['Experience'] = (d.expRole && d.expCompany && (d.expDesc || '').length > 30) ? 100
        : (d.expRole && d.expCompany) ? 60
            : d.expRole ? 30 : 0;

    S['Certifications'] = (d.certs || '').length > 20 ? 100
        : (d.achievements || '').length > 10 ? 50 : 0;

    /* --- Weighted total score --- */
    var weights = {
        'Personal Info': 15, 'Career Objective': 15, 'Education': 20,
        'Technical Skills': 20, 'Projects': 15, 'Experience': 10, 'Certifications': 5
    };

    var keys = Object.keys(S);
    var total = 0;
    for (var i = 0; i < keys.length; i++) {
        total += (S[keys[i]] / 100) * weights[keys[i]];
    }
    total = Math.round(total);

    /* --- Grade and strength --- */
    var grade = total >= 85 ? 'A+' : total >= 70 ? 'A' : total >= 55 ? 'B+' : total >= 40 ? 'B' : 'C';
    var strength = total >= 85 ? 'Excellent' : total >= 70 ? 'Very Good' : total >= 55 ? 'Good' : total >= 40 ? 'Average' : 'Needs Work';
    var gradeColors = { 'A+': '#22c55e', 'A': '#4ade80', 'B+': '#facc15', 'B': '#fb923c', 'C': '#f87171' };

    /* --- Animate score ring --- */
    var circ = 2 * Math.PI * 58; // circumference of circle r=58
    var ring = document.getElementById('ringBar');
    if (ring) {
        ring.style.strokeDasharray = circ;
        ring.style.strokeDashoffset = circ;
        setTimeout(function () {
            ring.style.strokeDashoffset = circ - (total / 100) * circ;
        }, 200);
    }

    /* --- Animate score number --- */
    var cur = 0;
    var numEl = document.getElementById('ringNum');
    var timer = setInterval(function () {
        cur += 2;
        if (cur >= total) { cur = total; clearInterval(timer); }
        if (numEl) numEl.textContent = cur;
    }, 18);

    /* --- Fill info tiles --- */
    function setEl(id, val, color) {
        var el = document.getElementById(id);
        if (!el) return;
        el.textContent = val;
        if (color) el.style.color = color;
    }

    setEl('gradeEl', grade, gradeColors[grade]);
    setEl('strengthEl', strength);
    setEl('skillsEl', tags.length);

    var done = 0;
    for (var k = 0; k < keys.length; k++) {
        if (S[keys[k]] > 0) done++;
    }
    setEl('doneEl', done + ' / 7');

    /* --- Render progress bars --- */
    var pw = document.getElementById('progWrap');
    if (pw) {
        pw.innerHTML = '';
        for (var p = 0; p < keys.length; p++) {
            var sn = keys[p];
            var sv = S[sn];
            var bc = sv >= 70 ? '#22c55e' : sv >= 40 ? '#f59e0b' : '#ef4444';

            var row = document.createElement('div');
            row.className = 'prog-row';
            row.innerHTML =
                '<div class="prog-labels">' +
                '<span>' + sn + '</span>' +
                '<span style="color:' + bc + '">' + sv + '%</span>' +
                '</div>' +
                '<div class="prog-bg">' +
                '<div class="prog-fill" data-w="' + sv + '" style="background:' + bc + '"></div>' +
                '</div>';
            pw.appendChild(row);
        }

        setTimeout(function () {
            var fills = document.querySelectorAll('.prog-fill');
            for (var f = 0; f < fills.length; f++) {
                fills[f].style.width = fills[f].getAttribute('data-w') + '%';
            }
        }, 300);
    }

    /* --- Keywords check --- */
    var allKw = [
        'Java', 'Python', 'HTML', 'CSS', 'JavaScript', 'SQL', 'MySQL',
        'Machine Learning', 'React', 'Node.js', 'MongoDB', 'Git', 'GitHub', 'Linux',
        'Data Structures', 'OOP', 'JDBC', 'Spring Boot', 'Android', 'REST API',
        'Bootstrap', 'C++', 'PHP', 'Django', 'Flutter'
    ];

    var allText = (
        tags.join(' ') + ' ' +
        (d.p1desc || '') + ' ' + (d.p2desc || '') + ' ' +
        (d.objective || '') + ' ' + (d.softskills || '')
    ).toLowerCase();

    var found = [];
    var miss = [];

    for (var kw = 0; kw < allKw.length; kw++) {
        if (allText.indexOf(allKw[kw].toLowerCase()) !== -1) {
            found.push(allKw[kw]);
        } else {
            miss.push(allKw[kw]);
        }
    }

    var fcEl = document.getElementById('foundChips');
    if (fcEl) {
        fcEl.innerHTML = found.length
            ? ''
            : '<span style="color:#888;font-size:13px;">No keywords found yet. Fill in skills and project details.</span>';
        for (var fi = 0; fi < found.length; fi++) {
            fcEl.innerHTML += '<span class="chip found">✅ ' + found[fi] + '</span>';
        }
    }

    var mcEl = document.getElementById('missChips');
    if (mcEl) {
        mcEl.innerHTML = '';
        for (var mi = 0; mi < Math.min(miss.length, 10); mi++) {
            mcEl.innerHTML += '<span class="chip miss">❌ ' + miss[mi] + '</span>';
        }
    }

    /* --- Suggestions --- */
    var suggs = [];

    if (!d.name || !d.email || !d.phone) {
        suggs.push({ t: 'error', m: 'Name, Email, and Phone are missing. Fill all personal details.' });
    } else {
        suggs.push({ t: 'good', m: 'Personal information is complete. Great start!' });
    }

    if (oLen < 80) {
        suggs.push({ t: 'warn', m: 'Career objective is too short. Write at least 2 to 3 proper sentences about your goal.' });
    } else {
        suggs.push({ t: 'good', m: 'Career objective is well-written. Recruiters will appreciate this.' });
    }

    if (tags.length < 6) {
        suggs.push({ t: 'warn', m: 'Add more technical skills. Aim for at least 6 to 8 relevant skills.' });
    } else {
        suggs.push({ t: 'good', m: 'Good number of skills listed. Keep them relevant to your field.' });
    }

    if (!d.p1title) {
        suggs.push({ t: 'error', m: 'No project added. Projects are the most important section for freshers. Add at least one.' });
    } else if (pLen < 60) {
        suggs.push({ t: 'warn', m: 'Project description is too short. Describe the technology stack, your role, and what problem it solves.' });
    } else {
        suggs.push({ t: 'good', m: 'Project details look solid. Good work!' });
    }

    if (!d.expRole) {
        suggs.push({ t: 'warn', m: 'No internship or experience added. Even a short college project listed as experience helps.' });
    } else {
        suggs.push({ t: 'good', m: 'Experience section filled. Internships add great value for fresher resumes.' });
    }

    if (!(d.certs || '').trim()) {
        suggs.push({ t: 'warn', m: 'Add certifications from Coursera, NPTEL, Udemy, or Google to boost your profile.' });
    } else {
        suggs.push({ t: 'good', m: 'Certifications listed. They show self-learning and add credibility.' });
    }

    if (!d.links) {
        suggs.push({ t: 'warn', m: 'Add your LinkedIn or GitHub profile link. Recruiters always check these.' });
    }

    if (found.length < 5) {
        suggs.push({ t: 'warn', m: 'Your resume matches only ' + found.length + ' keywords. Add more from job descriptions.' });
    } else {
        suggs.push({ t: 'good', m: 'Good keyword match! ' + found.length + ' out of ' + allKw.length + ' keywords found.' });
    }

    /* --- Render suggestions --- */
    var sw = document.getElementById('suggWrap');
    if (sw) {
        sw.innerHTML = '';
        var icons = { good: '✅', warn: '⚠️', error: '❌' };
        for (var sg = 0; sg < suggs.length; sg++) {
            var s = suggs[sg];
            var div = document.createElement('div');
            div.className = 'sugg-item ' + s.t;
            div.innerHTML = '<span class="sugg-ico">' + icons[s.t] + '</span><span>' + s.m + '</span>';
            sw.appendChild(div);
        }
    }
}


/* =============================================
   10. HTML ESCAPE HELPER
   ============================================= */
function esc(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}


/* =============================================
   11. TEMPLATE COLOR HELPER — for download.html
   ============================================= */
function getTplColors(tpl) {
    if (tpl === 'blue') {
        return {
            headerBg: '#1e40af',
            headerText: '#ffffff',
            accent: '#1e40af',
            border: '#1e40af',
            subText: 'rgba(255,255,255,0.85)',
            linkText: 'rgba(200,220,255,0.95)',
            pdfR: 30, pdfG: 64, pdfB: 175
        };
    } else if (tpl === 'green') {
        return {
            headerBg: '#065f46',
            headerText: '#ffffff',
            accent: '#065f46',
            border: '#065f46',
            subText: 'rgba(255,255,255,0.85)',
            linkText: 'rgba(200,255,230,0.95)',
            pdfR: 6, pdfG: 95, pdfB: 70
        };
    } else if (tpl === 'minimal') {
        return {
            headerBg: 'transparent',
            headerText: '#111111',
            accent: '#111111',
            border: '#111111',
            subText: '#444444',
            linkText: '#1a56db',
            pdfR: 17, pdfG: 17, pdfB: 30
        };
    } else {
        /* classic — dark navy */
        return {
            headerBg: '#1a1a2e',
            headerText: '#ffffff',
            accent: '#1a1a2e',
            border: '#1a1a2e',
            subText: 'rgba(255,255,255,0.85)',
            linkText: 'rgba(200,210,255,0.95)',
            pdfR: 26, pdfG: 26, pdfB: 46
        };
    }
}


/* =============================================
   12. BUILD HTML PREVIEW — for download.html
   ============================================= */
function buildPreview() {
    var paper = document.getElementById('resumePaper');
    var saved = localStorage.getItem('resumeData');

    if (!saved) {
        paper.innerHTML =
            '<div style="text-align:center;padding:60px 20px;color:#999;">' +
            '<p style="font-size:16px;margin-bottom:12px;">⚠️ No Resume Data Found</p>' +
            '<p>Please go to <a href="build.html" style="color:#7c5cfc;">Build Resume</a> and fill in your details first.</p>' +
            '</div>';
        return;
    }

    var d = JSON.parse(saved);
    var tgs = d.skillTags || [];
    var tpl = (typeof currentTpl !== 'undefined') ? currentTpl : 'classic';
    var c = getTplColors(tpl);

    var html = '';

    /* --- HEADER --- */
    if (tpl === 'minimal') {
        html += '<div style="text-align:center;border-bottom:2.5px solid #111;padding-bottom:12px;margin-bottom:14px;">';
    } else {
        html += '<div style="background:' + c.headerBg + ';text-align:center;padding:18px 24px;margin:-40px -50px 16px;">';
    }

    html += '<div class="res-name" style="color:' + c.headerText + ';">' + esc(d.name || 'Your Full Name') + '</div>';

    var contact = [d.email, d.phone, d.location].filter(Boolean).join('   |   ');
    if (contact) {
        html += '<div class="res-contact" style="color:' + c.subText + ';">' + esc(contact) + '</div>';
    }
    if (d.links) {
        html += '<div class="res-links" style="color:' + c.linkText + ';">' + esc(d.links) + '</div>';
    }
    html += '</div>';

    /* --- Section title helper --- */
    function resSection(title) {
        return '<div class="res-sec-title" style="color:' + c.accent + ';border-color:' + c.border + ';">' + title + '</div>';
    }

    /* --- CAREER OBJECTIVE --- */
    if (d.objective && d.objective.trim()) {
        html += resSection('Career Objective');
        html += '<div class="res-body">' + esc(d.objective) + '</div>';
    }

    /* --- EDUCATION --- */
    if (d.degree || d.college) {
        html += resSection('Education');
        if (d.degree) html += '<div class="res-bold">' + esc(d.degree) + '</div>';
        var col = [d.college, d.university].filter(Boolean).join(' — ');
        if (col) html += '<div class="res-sub">' + esc(col) + '</div>';
        var yc = [d.year ? 'Year: ' + d.year : '', d.cgpa ? 'CGPA: ' + d.cgpa : ''].filter(Boolean).join('   |   ');
        if (yc) html += '<div class="res-sub">' + esc(yc) + '</div>';
        if (d.hsc) html += '<div class="res-sub">12th (HSC): ' + esc(d.hsc) + '</div>';
        if (d.ssc) html += '<div class="res-sub">10th (SSC): ' + esc(d.ssc) + '</div>';
    }

    /* --- TECHNICAL SKILLS --- */
    if (tgs.length > 0) {
        html += resSection('Technical Skills');
        var tagHtml = '';
        for (var ti = 0; ti < tgs.length; ti++) {
            tagHtml += '<span class="res-skill-tag" style="color:' + c.accent + ';">' + esc(tgs[ti]) + '</span>';
        }
        html += '<div style="margin-bottom:6px;">' + tagHtml + '</div>';
        if (d.softskills) html += '<div class="res-sub"><strong>Soft Skills:</strong> ' + esc(d.softskills) + '</div>';
        if (d.languages) html += '<div class="res-sub"><strong>Languages:</strong> ' + esc(d.languages) + '</div>';
    }

    /* --- PROJECTS --- */
    if (d.p1title) {
        html += resSection('Projects');

        html += '<div class="res-proj">';
        html += '<div class="res-bold">' + esc(d.p1title);
        if (d.p1dur) html += ' <span class="res-italic" style="font-weight:normal;"> — ' + esc(d.p1dur) + '</span>';
        html += '</div>';
        if (d.p1tech) html += '<div class="res-italic" style="color:' + c.accent + ';">Technologies: ' + esc(d.p1tech) + '</div>';
        if (d.p1desc) html += '<div class="res-body">' + esc(d.p1desc) + '</div>';
        if (d.p1link) html += '<div class="res-sub" style="color:#1a56db;">Link: ' + esc(d.p1link) + '</div>';
        html += '</div>';

        if (d.p2title) {
            html += '<div class="res-proj">';
            html += '<div class="res-bold">' + esc(d.p2title);
            if (d.p2dur) html += ' <span class="res-italic" style="font-weight:normal;"> — ' + esc(d.p2dur) + '</span>';
            html += '</div>';
            if (d.p2tech) html += '<div class="res-italic" style="color:' + c.accent + ';">Technologies: ' + esc(d.p2tech) + '</div>';
            if (d.p2desc) html += '<div class="res-body">' + esc(d.p2desc) + '</div>';
            html += '</div>';
        }
    }

    /* --- EXPERIENCE --- */
    if (d.expRole) {
        html += resSection('Internship / Work Experience');
        html += '<div class="res-bold">' + esc(d.expRole);
        if (d.expCompany) html += ' — ' + esc(d.expCompany);
        html += '</div>';
        var expSub = [d.expDur, d.expLoc].filter(Boolean).join('   |   ');
        if (expSub) html += '<div class="res-sub">' + esc(expSub) + '</div>';
        if (d.expDesc) html += '<div class="res-body">' + esc(d.expDesc) + '</div>';
    }

    /* --- CERTIFICATIONS --- */
    if (d.certs && d.certs.trim()) {
        html += resSection('Certifications');
        var certArr = d.certs.split('\n').filter(function (l) { return l.trim(); });
        html += '<ul class="res-bullet">';
        for (var ci = 0; ci < certArr.length; ci++) {
            html += '<li>' + esc(certArr[ci].trim()) + '</li>';
        }
        html += '</ul>';
    }

    /* --- ACHIEVEMENTS --- */
    if (d.achievements && d.achievements.trim()) {
        html += resSection('Achievements & Awards');
        var achArr = d.achievements.split('\n').filter(function (l) { return l.trim(); });
        html += '<ul class="res-bullet">';
        for (var ai = 0; ai < achArr.length; ai++) {
            html += '<li>' + esc(achArr[ai].trim()) + '</li>';
        }
        html += '</ul>';
    }

    /* --- EXTRA CURRICULAR --- */
    if (d.extra && d.extra.trim()) {
        html += resSection('Extra-Curricular Activities');
        html += '<div class="res-body">' + esc(d.extra) + '</div>';
    }

    /* --- LANGUAGES (if skills not added) --- */
    if (tgs.length === 0 && d.languages) {
        html += resSection('Languages Known');
        html += '<div class="res-body">' + esc(d.languages) + '</div>';
    }

    /* --- DECLARATION --- */
    var declText = (d.declaration && d.declaration.trim())
        ? d.declaration
        : 'I hereby declare that all the information provided above is true and correct to the best of my knowledge and belief.';
    html += '<div class="res-decl">' + esc(declText) + '</div>';

    paper.innerHTML = html;
}


/* =============================================
   13. PDF DOWNLOAD — PROPER A4 PAGE FORMAT
   ============================================= */
function downloadPDF() {

    /* Check jsPDF library loaded */
    if (typeof window.jspdf === 'undefined') {
        alert('PDF library is not loaded yet. Please check your internet connection and refresh the page.');
        return;
    }

    /* Check resume data exists */
    var saved = localStorage.getItem('resumeData');
    if (!saved) {
        alert('No resume data found! Please fill the Build Resume form first.');
        window.location.href = 'build.html';
        return;
    }

    var d = JSON.parse(saved);
    var tgs = d.skillTags || [];
    var tpl = (typeof currentTpl !== 'undefined') ? currentTpl : 'classic';
    var c = getTplColors(tpl);
    var acR = c.pdfR;
    var acG = c.pdfG;
    var acB = c.pdfB;

    /* Create PDF — A4 size in mm */
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    var pageW = 210;
    var pageH = 297;
    var mL = 18;   /* left margin */
    var mR = 18;   /* right margin */
    var cW = pageW - mL - mR;  /* content width = 174mm */
    var y = 0;    /* current Y position */

    /* --- Helper: check if new page needed --- */
    function checkPage(needed) {
        needed = needed || 8;
        if (y + needed > pageH - 14) {
            doc.addPage();
            y = 16;
        }
    }

    /* --- Helper: write text with word wrap --- */
    function writeText(text, fontSize, fontStyle, cR, cG, cB, xOff) {
        doc.setFontSize(fontSize || 11);
        doc.setFont('times', fontStyle || 'normal');
        doc.setTextColor(cR !== undefined ? cR : 30, cG !== undefined ? cG : 30, cB !== undefined ? cB : 30);
        var xPos = mL + (xOff || 0);
        var width = cW - (xOff || 0);
        var lines = doc.splitTextToSize(String(text || ''), width);
        checkPage(lines.length * (fontSize || 11) * 0.42);
        doc.text(lines, xPos, y);
        y += lines.length * (fontSize || 11) * 0.42;
    }

    /* --- Helper: draw section title with line --- */
    function sectionTitle(title) {
        y += 4;
        checkPage(9);
        doc.setFontSize(10);
        doc.setFont('times', 'bold');
        doc.setTextColor(acR, acG, acB);
        doc.text(title.toUpperCase(), mL, y);
        y += 1.5;
        doc.setDrawColor(acR, acG, acB);
        doc.setLineWidth(0.5);
        doc.line(mL, y, pageW - mR, y);
        y += 5;
        doc.setTextColor(30, 30, 30);
    }

    /* ==========================================
       HEADER SECTION
       ========================================== */
    if (tpl !== 'minimal') {
        /* Colored header band */
        doc.setFillColor(acR, acG, acB);
        doc.rect(0, 0, pageW, 30, 'F');
        y = 10;

        /* Name */
        doc.setFontSize(20);
        doc.setFont('times', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text(String(d.name || 'Your Name'), pageW / 2, y, { align: 'center' });
        y += 7;

        /* Contact */
        var ctParts = [d.email, d.phone, d.location].filter(Boolean);
        if (ctParts.length > 0) {
            doc.setFontSize(9);
            doc.setFont('times', 'normal');
            doc.setTextColor(220, 225, 255);
            doc.text(ctParts.join('   |   '), pageW / 2, y, { align: 'center' });
            y += 5;
        }

        /* Links */
        if (d.links) {
            doc.setFontSize(8.5);
            doc.setTextColor(190, 210, 255);
            doc.text(String(d.links), pageW / 2, y, { align: 'center' });
            y += 4;
        }

        y = 34; /* content starts below header */

    } else {
        /* Minimal template — plain text header */
        y = 14;
        doc.setFontSize(20);
        doc.setFont('times', 'bold');
        doc.setTextColor(17, 17, 30);
        doc.text(String(d.name || 'Your Name'), pageW / 2, y, { align: 'center' });
        y += 6;

        var ctParts2 = [d.email, d.phone, d.location].filter(Boolean);
        if (ctParts2.length > 0) {
            doc.setFontSize(9.5);
            doc.setFont('times', 'normal');
            doc.setTextColor(80, 80, 80);
            doc.text(ctParts2.join('   |   '), pageW / 2, y, { align: 'center' });
            y += 5;
        }

        if (d.links) {
            doc.setFontSize(9);
            doc.setTextColor(26, 86, 219);
            doc.text(String(d.links), pageW / 2, y, { align: 'center' });
            y += 5;
        }

        /* Bottom border */
        doc.setDrawColor(17, 17, 30);
        doc.setLineWidth(0.7);
        doc.line(mL, y, pageW - mR, y);
        y += 5;
    }

    /* ==========================================
       CAREER OBJECTIVE
       ========================================== */
    if (d.objective && d.objective.trim()) {
        sectionTitle('Career Objective');
        writeText(d.objective, 11, 'normal', 40, 40, 40);
        y += 2;
    }

    /* ==========================================
       EDUCATION
       ========================================== */
    if (d.degree || d.college) {
        sectionTitle('Education');

        if (d.degree) writeText(d.degree, 11.5, 'bold', 20, 20, 20);

        var colLine = [d.college, d.university].filter(Boolean).join(' — ');
        if (colLine) writeText(colLine, 11, 'normal', 60, 60, 60);

        var ycLine = [
            d.year ? 'Year of Passing: ' + d.year : '',
            d.cgpa ? 'CGPA / Percentage: ' + d.cgpa : ''
        ].filter(Boolean).join('   |   ');
        if (ycLine) writeText(ycLine, 10.5, 'normal', 80, 80, 80);

        if (d.hsc) writeText('12th (HSC): ' + d.hsc, 10.5, 'normal', 80, 80, 80);
        if (d.ssc) writeText('10th (SSC): ' + d.ssc, 10.5, 'normal', 80, 80, 80);
        y += 2;
    }

    /* ==========================================
       TECHNICAL SKILLS
       ========================================== */
    if (tgs.length > 0) {
        sectionTitle('Technical Skills');
        writeText(tgs.join('   •   '), 11, 'normal', 30, 30, 30);
        y += 1;
        if (d.softskills) writeText('Soft Skills: ' + d.softskills, 10.5, 'italic', 70, 70, 70);
        if (d.languages) writeText('Languages Known: ' + d.languages, 10.5, 'normal', 70, 70, 70);
        y += 2;
    }

    /* ==========================================
       PROJECTS
       ========================================== */
    if (d.p1title) {
        sectionTitle('Projects');

        /* Project 1 */
        var p1Head = String(d.p1title) + (d.p1dur ? '   (' + d.p1dur + ')' : '');
        writeText(p1Head, 11.5, 'bold', 20, 20, 20);
        if (d.p1tech) writeText('Technologies Used: ' + d.p1tech, 10.5, 'italic', acR, acG, acB);
        if (d.p1desc) writeText(d.p1desc, 11, 'normal', 50, 50, 50);
        if (d.p1link) writeText('Link: ' + d.p1link, 10, 'normal', 26, 86, 219);
        y += 2;

        /* Project 2 */
        if (d.p2title) {
            var p2Head = String(d.p2title) + (d.p2dur ? '   (' + d.p2dur + ')' : '');
            writeText(p2Head, 11.5, 'bold', 20, 20, 20);
            if (d.p2tech) writeText('Technologies Used: ' + d.p2tech, 10.5, 'italic', acR, acG, acB);
            if (d.p2desc) writeText(d.p2desc, 11, 'normal', 50, 50, 50);
            y += 2;
        }
    }

    /* ==========================================
       INTERNSHIP / EXPERIENCE
       ========================================== */
    if (d.expRole) {
        sectionTitle('Internship / Work Experience');

        var expHead = String(d.expRole) + (d.expCompany ? ' — ' + d.expCompany : '');
        writeText(expHead, 11.5, 'bold', 20, 20, 20);

        var expSub = [d.expDur, d.expLoc].filter(Boolean).join('   |   ');
        if (expSub) writeText(expSub, 10.5, 'normal', 80, 80, 80);
        if (d.expDesc) writeText(d.expDesc, 11, 'normal', 50, 50, 50);
        y += 2;
    }

    /* ==========================================
       CERTIFICATIONS — bullet list
       ========================================== */
    if (d.certs && d.certs.trim()) {
        sectionTitle('Certifications');
        var certArr = d.certs.split('\n').filter(function (l) { return l.trim(); });
        for (var ci = 0; ci < certArr.length; ci++) {
            checkPage(7);
            doc.setFontSize(11);
            doc.setFont('times', 'normal');
            doc.setTextColor(40, 40, 40);
            var cLine = '•   ' + certArr[ci].trim();
            var cLines = doc.splitTextToSize(cLine, cW - 4);
            doc.text(cLines, mL + 2, y);
            y += cLines.length * 4.8;
        }
        y += 2;
    }

    /* ==========================================
       ACHIEVEMENTS — bullet list
       ========================================== */
    if (d.achievements && d.achievements.trim()) {
        sectionTitle('Achievements & Awards');
        var achArr = d.achievements.split('\n').filter(function (l) { return l.trim(); });
        for (var ai2 = 0; ai2 < achArr.length; ai2++) {
            checkPage(7);
            doc.setFontSize(11);
            doc.setFont('times', 'normal');
            doc.setTextColor(40, 40, 40);
            var aLine = '•   ' + achArr[ai2].trim();
            var aLines = doc.splitTextToSize(aLine, cW - 4);
            doc.text(aLines, mL + 2, y);
            y += aLines.length * 4.8;
        }
        y += 2;
    }

    /* ==========================================
       EXTRA CURRICULAR
       ========================================== */
    if (d.extra && d.extra.trim()) {
        sectionTitle('Extra-Curricular Activities');
        writeText(d.extra, 11, 'normal', 50, 50, 50);
        y += 2;
    }

    /* ==========================================
       DECLARATION
       ========================================== */
    checkPage(18);
    y += 4;

    /* Thin line above declaration */
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(mL, y, pageW - mR, y);
    y += 5;

    var declText = (d.declaration && d.declaration.trim())
        ? d.declaration
        : 'I hereby declare that all the information provided above is true and correct to the best of my knowledge and belief.';

    doc.setFontSize(9.5);
    doc.setFont('times', 'italic');
    doc.setTextColor(120, 120, 120);
    var declLines = doc.splitTextToSize(declText, cW);
    doc.text(declLines, mL, y);
    y += declLines.length * 4.2;

    /* Signature line */
    y += 7;
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text('Name: ' + String(d.name || '_______________'), mL, y);
    doc.text('Date: _______________', pageW - mR - 52, y);

    /* ==========================================
       PAGE FOOTER — on every page
       ========================================== */
    var totalPages = doc.internal.getNumberOfPages();
    for (var pg = 1; pg <= totalPages; pg++) {
        doc.setPage(pg);
        doc.setFontSize(7.5);
        doc.setFont('times', 'italic');
        doc.setTextColor(180, 180, 180);
        doc.text(
            'Generated by Smart Resume Analyzer — SPPU Final Year Project 2025   |   Page ' + pg + ' of ' + totalPages,
            pageW / 2,
            pageH - 6,
            { align: 'center' }
        );
    }

    /* ==========================================
       SAVE PDF FILE
       ========================================== */
    var fileName = String(d.name || 'Resume').replace(/\s+/g, '_') + '_Resume.pdf';
    doc.save(fileName);
}


/* =============================================
   14. PAGE LOAD INIT
   ============================================= */
window.addEventListener('DOMContentLoaded', function () {

    /* build.html — load saved data into form */
    if (document.getElementById('tagsBox')) {
        loadData();
        setupObjCounter();
        renderTags();
    }

    /* analyze.html — run analysis on load */
    if (document.getElementById('analysisBox')) {
        runAnalysis();
    }

    /* download.html — build preview on load */
    if (document.getElementById('resumePaper')) {
        buildPreview();
    }
});