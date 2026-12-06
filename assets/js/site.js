/* GO NEXT 中文站 · 零依赖交互
   原则：所有内容默认可见，JS 只做增强；JS 失效时页面完整可读。 */
(function () {
  'use strict';

  // 移动端菜单
  var burger = document.getElementById('hamburger');
  var nav = document.getElementById('mainnav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 需求表单：静态站无后端，生成可复制的需求摘要，不伪造提交成功
  var form = document.getElementById('request-form');
  var msg = document.getElementById('form-msg');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var L = document.documentElement.lang;
      var isEN = L === 'en', isJA = L === 'ja', isDE = L === 'de';
      var labels = isDE ? {
        company: 'Unternehmen', industry: 'Branche', country: 'Land / Region',
        contact: 'Ansprechpartner', role: 'Funktion', email: 'E-Mail',
        program: 'Interessantes Programm', question: 'Aktuelle Priorität',
        timing: 'Gewünschter Zeitraum', people: 'Teilnehmende', language: 'Sprachbedarf', note: 'Anmerkungen'
      } : isJA ? {
        company: '会社名', industry: '業界', country: '国・地域',
        contact: 'ご担当者名', role: '役職', email: 'メールアドレス',
        program: 'ご関心のあるプログラム', question: '現在の優先課題',
        timing: 'ご希望時期', people: '参加人数', language: '言語のご希望', note: '備考'
      } : isEN ? {
        company: 'Company', industry: 'Industry', country: 'Country / region',
        contact: 'Contact person', role: 'Role', email: 'Email',
        program: 'Programme of interest', question: 'Current priority problem',
        timing: 'Preferred timing', people: 'Participants', language: 'Language needs', note: 'Notes'
      } : {
        company: '企业名称', industry: '所属行业', country: '国家 / 地区',
        contact: '联系人', role: '职务', email: '联系邮箱',
        program: '关注的研学方向', question: '当前想解决的问题',
        timing: '期望时间', people: '预计人数', language: '语言需求', note: '补充说明'
      };
      var heading = isDE ? '[GO NEXT · Bedarfsübersicht]'
                  : isJA ? '【GO NEXT 視察ニーズ概要】'
                  : isEN ? '[GO NEXT · Needs assessment summary]'
                         : '【GO NEXT 研学需求摘要】';
      var sep = (isEN || isDE) ? ': ' : '：';
      var lines = [heading, ''];
      Object.keys(labels).forEach(function (k) {
        var el = form.elements[k];
        var v = el && el.value ? String(el.value).trim() : '';
        if (v) lines.push(labels[k] + sep + v);
      });
      var text = lines.join('\n');
      var ok = false;
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (err) { ok = false; }
      var copied = isDE ? 'Übersicht kopiert. Fügen Sie sie in eine E-Mail an das GO NEXT-Team ein.'
                 : isJA ? '概要をコピーしました。メールに貼り付けて GO NEXT チームにお送りください。'
                 : isEN ? 'Summary copied. Paste it into an email to the GO NEXT team.'
                        : '需求摘要已复制，粘贴到邮件里即可发给 GO NEXT 团队。';
      var generated = isDE ? 'Übersicht erstellt. Alles markieren, kopieren und an das GO NEXT-Team senden.'
                    : isJA ? '概要を作成しました。全選択してコピーし、GO NEXT チームにお送りください。'
                    : isEN ? 'Summary generated. Select all, copy, and send it to the GO NEXT team.'
                           : '需求摘要已生成，请全选复制后发送给 GO NEXT 团队。';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (msg) msg.textContent = copied;
        }).catch(function () {});
      }
      if (msg) {
        msg.textContent = ok || (navigator.clipboard && navigator.clipboard.writeText) ? copied : generated;
        var pre = document.getElementById('form-preview');
        if (pre) { pre.value = text; pre.parentNode.style.display = 'block'; }
      }
    });
  }
  // 首页需求表 → 完整需求表：把上一页已写的方向与问题带过来，避免重复填写
  (function prefillRequest() {
    if (!document.getElementById('request-form')) return;
    var params = new URLSearchParams(window.location.search);
    var map = { program: 'program', question: 'question', email: 'email' };
    var filled = 0;
    Object.keys(map).forEach(function (k) {
      var v = params.get(k);
      var el = document.getElementById(map[k]);
      if (!v || !el) return;
      el.value = v;
      filled += 1;
    });
    if (!filled) return;
    var msg = document.getElementById('form-msg');
    if (msg) msg.textContent = document.documentElement.lang === 'en'
      ? 'We carried over what you wrote on the home page. Add the remaining details to generate your summary.'
      : document.documentElement.lang === 'ja'
      ? 'ホームページでご記入いただいた内容を引き継ぎました。残りの項目を入力すると概要を作成できます。'
      : '已把你在首页写的内容带过来，补充其余信息即可生成需求摘要。';
    var form = document.getElementById('request-form');
    if (form && form.scrollIntoView) form.scrollIntoView({ block: 'center' });
  })();

  // 产业资源页：分类 chip 作为锚点导航，滚动时高亮当前分组
  (function ecoJump() {
    var chips = Array.prototype.slice.call(document.querySelectorAll('#eco-chips .chip'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('.eco-groups .eg'));
    if (!chips.length || !groups.length || !('IntersectionObserver' in window)) {
      if (chips.length) chips[0].classList.add('on');
      return;
    }
    function setOn(id) {
      chips.forEach(function (c) { c.classList.toggle('on', c.getAttribute('href') === '#' + id); });
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        setOn(chip.getAttribute('href').slice(1));
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setOn(en.target.id);
      });
    }, { rootMargin: '-88px 0px -62% 0px', threshold: 0 });
    groups.forEach(function (g) { io.observe(g); });
    setOn(groups[0].id);
  })();

  // 主导航「项目」下拉（PRD 1.3）：点击展开，点外部关闭
  (function navDrop() {
    var drops = Array.prototype.slice.call(document.querySelectorAll('[data-drop]'));
    if (!drops.length) return;
    drops.forEach(function (d) {
      var btn = d.querySelector('.nav-drop-btn');
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var open = !d.classList.contains('open');
        d.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    document.addEventListener('click', function (e) {
      drops.forEach(function (d) {
        if (!d.contains(e.target)) {
          d.classList.remove('open');
          var b = d.querySelector('.nav-drop-btn');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
    });
  })();

  // 首页板块折叠 + 缩略导航（V5）
  (function sectionNav() {
    var accs = Array.prototype.slice.call(document.querySelectorAll('details.acc'));
    var subnav = document.getElementById('subnav');
    var allBtn = document.getElementById('acc-all');
    if (!accs.length) return;

    function openTarget(id) {
      var el = id && document.getElementById(id);
      if (el && el.tagName === 'DETAILS' && !el.open) el.open = true;
    }

    // 点击锚点：先展开对应板块，再滚动
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)) return;
      openTarget(id);
    });

    // 带 hash 直接进入时也要展开
    if (window.location.hash) openTarget(window.location.hash.slice(1));

    // 全部展开 / 收起
    if (allBtn) {
      allBtn.addEventListener('click', function () {
        var expand = allBtn.getAttribute('aria-expanded') !== 'true';
        accs.forEach(function (d) { d.open = expand; });
        allBtn.setAttribute('aria-expanded', expand ? 'true' : 'false');
        allBtn.textContent = expand ? '全部收起' : '全部展开';
      });
    }

    if (!subnav) return;
    var links = Array.prototype.slice.call(subnav.querySelectorAll('a[href^="#"]'));

    function setActive(id) {
      links.forEach(function (a) {
        a.classList.toggle('on', a.getAttribute('href') === '#' + id);
      });
    }

    // 用滚动位置判断当前板块（折叠状态下高度仍然可测）
    var targets = links.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    }).filter(Boolean);

    var ticking = false;
    function calc() {
      ticking = false;
      var y = window.scrollY + 150;
      var current = targets[0];
      targets.forEach(function (t) {
        if (t.offsetTop <= y) current = t;
      });
      if (current) setActive(current.id);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(calc); }
    }, { passive: true });
    calc();
  })();
})();
