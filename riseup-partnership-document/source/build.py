#!/usr/bin/env python3
"""
RISEUP — Agency Partnership Proposal (editable source).

Edit the texts in CONTENT below (Armenian: "hy", English: "en"), then run:
    python3 build.py            # writes proposal_hy.html and proposal_en.html
    node render.cjs             # writes the two PDFs next to this folder
Both language versions share one layout (style.css), so they always stay equivalent.
Facts used here are verified against the RISEUP website source (src/config/brand.ts, src/locales/*.json).
"""
from pathlib import Path
from html import escape

HERE = Path(__file__).parent

CONTACT = {
    "site": "riseup-group.com",
    "site_url": "https://riseup-group.com",
    "email": "riseup.group.2026@gmail.com",
    "phone": "+374 77 200 433",
}

CONTENT = {
    "hy": {
        "lang": "hy",
        "title": "RISEUP · Գործընկերության առաջարկ",
        "footer": "RISEUP · Գործընկերության առաջարկ",
        "city": "Երևան, Հայաստան",
        "cover": {
            "eyebrow": "Գործընկերության առաջարկ գործակալությունների համար",
            "h1": "Ձեր արտաքին տեխնոլոգիական և ծրագրավորման թիմը",
            "msg": "Ընդլայնեք ծառայությունները։ Աճեցրեք բիզնեսը։ <span>Տեխնոլոգիան՝ մեզ։</span>",
            "desc": "Օգնում ենք գործակալություններին ընդլայնել թվային ծառայությունները՝ կայքերով, AI լուծումներով, ավտոմատացմամբ և անհատական ծրագրային ապահովմամբ։",
        },
        "p2": {
            "sec": "Ովքեր ենք մենք",
            "eyebrow": "Ովքեր ենք մենք և ինչ ենք առաջարկում",
            "h2": "Տեխնիկական իրականացում՝ առանց սեփական ծրագրավորողների թիմի",
            "lead": "RISEUP-ը տեխնոլոգիական թիմ է Երևանում։ Ստեղծում ենք կայքեր, AI օգնականներ, ավտոմատացման և կառավարման համակարգեր։ Գործակալությունների համար մենք տեխնիկական իրականացնողն ենք. դուք ձեր հաճախորդներին առաջարկում եք նոր թվային ծառայություններ, իսկ մշակումն ու ներդրումը մենք ենք անում։",
            "note": "Լուծումները պատրաստում ենք հայերեն, ռուսերեն և անգլերեն։",
            "services": [
                ("Կայքերի մշակում", "Բազմալեզու կորպորատիվ կայքեր, առցանց խանութներ և պրեմիում 3D կայքեր։"),
                ("AI օգնականներ և AI ադմինիստրատորներ", "Պատասխանում են Instagram-ում, WhatsApp-ում, Telegram-ում և կայքում՝ շուրջօրյա։ Գրանցում են այցեր և պատվերներ, բարդ հարցերը փոխանցում են աշխատակցին։"),
                ("Բիզնես գործընթացների ավտոմատացում", "Հիշեցումներ, ծանուցումներ, հաշվետվություններ և կրկնվող առաջադրանքներ՝ առանց ձեռքով աշխատանքի։"),
                ("CRM և հայտերի կառավարում", "Բոլոր հայտերն ու հաճախորդները մեկ տեղում՝ կարգավիճակներով, պատասխանատուներով և հաջորդ քայլերով։"),
                ("Առցանց պատվերների և ամրագրման համակարգեր", "Պատվերներ զրույցներից և կայքից, առցանց ամրագրում, ռեստորանի մենյու և խոհանոցի էկրան։"),
                ("Վահանակներ և անհատական վեբ հավելվածներ", "Կառավարման վահանակներ, աշխատակիցների հավելվածներ և ներքին գործիքներ՝ հաճախորդի գործընթացների համար։"),
            ],
        },
        "p3": {
            "sec": "Գործընկերության մոդելներ",
            "eyebrow": "Գործընկերության մոդելներ",
            "h2": "Ընտրեք համագործակցության ձեզ հարմար ձևաչափը",
            "models": [
                {
                    "title": "«Սպիտակ պիտակ» (White Label) գործընկերություն",
                    "sum": "Ծառայությունները վաճառում եք ձեր բրենդի անունով։ RISEUP-ը կատարում է տեխնիկական մշակումը, իսկ դուք պահպանում եք կապը հաճախորդի հետ և ինքներդ եք սահմանում ձեր առևտրային հավելագինը։",
                    "bullets": ["Ձեր բրենդը և ձեր հաճախորդը", "Մենք աշխատում ենք ձեր թիմի հետևում", "Գործընկերային գին, որին ավելացնում եք ձեր հավելագինը"],
                    "you": "Հաճախորդի հետ կապ, վաճառք, գնագոյացում", "we": "Խորհրդատվություն, մշակում, ներդրում, աջակցություն",
                },
                {
                    "title": "Ուղղորդման գործընկերություն",
                    "sum": "Դուք մեզ ներկայացնում եք հաճախորդին։ Մենք իրականացնում ենք տեխնիկական խորհրդատվությունը և նախագիծը, իսկ դուք ստանում եք համաձայնեցված ուղղորդման վարձատրություն։",
                    "bullets": ["Նվազագույն ներգրավվածություն ձեր կողմից", "Նախագիծը ամբողջությամբ վարում ենք մենք", "Համաձայնեցված ուղղորդման վարձատրություն"],
                    "you": "Ծանոթացում հաճախորդի հետ", "we": "Խորհրդատվություն, առաջարկ, նախագծի իրականացում",
                },
            ],
            "you": "Գործակալություն", "we": "RISEUP",
            "note": "Հավելագնի, ուղղորդման վարձատրության և վճարման պայմանները համաձայնեցվում են յուրաքանչյուր գործընկերոջ հետ առանձին։",
        },
        "p4": {
            "sec": "Մեր աշխատանքները",
            "eyebrow": "Մեր ստեղծածը",
            "h2": "Իրական կայք և գործող համակարգեր, որոնք մենք ենք կառուցել",
            "items": [
                ("live", "Գործող կայք", "riseup-group.com", "Մեր սեփական կայքը՝ երեք լեզվով, ինտերակտիվ 3D տեսարանով, ծառայությունների, օրինակների և գների էջերով։", "site-hy.jpg", None),
                ("demo", "Ցուցադրական համակարգ", "Առցանց պատվերներ և խոհանոցի էկրան", "Պատվերը QR կոդով կամ կայքից ակնթարթորեն հասնում է խոհանոցի էկրանին, իսկ հաճախորդը տեսնում է կարգավիճակը իրական ժամանակում։", "kds.jpg", "dining-mobile.jpg"),
                ("demo", "Ցուցադրական համակարգ", "AI օգնական և կառավարման վահանակ", "Բոլոր ալիքների հաղորդագրությունները մեկ տեղում, AI-ի պատրաստած պատասխանի սևագիր, որը հաստատում է աշխատակիցը, և կառավարման վահանակ։", "inbox.jpg", None),
            ],
            "note": "Ցուցադրական համակարգերը RISEUP-ի մշակումներ են՝ օրինակային տվյալներով։ Դրանք հաճախորդի նախագծեր չեն և ցույց են տալիս, թե ինչ կարող ենք կառուցել ձեր հաճախորդների համար։",
        },
        "p5": {
            "sec": "Աշխատանքի ընթացք",
            "eyebrow": "Ինչպես ենք աշխատում",
            "h2": "Պարզ ընթացք՝ հաճախորդի կարիքից մինչև գործարկում",
            "steps": [
                ("Հաճախորդի հնարավորություն", "Դուք բացահայտում եք հաճախորդի կարիքը։"),
                ("Պահանջներ և խորհրդատվություն", "Միասին պարզում ենք խնդիրը և պահանջները։"),
                ("Նախագծի առաջարկ", "Ներկայացնում ենք ծավալը, ժամկետները և արժեքը։"),
                ("Մշակում և ներդրում", "Ստեղծում, փորձարկում և գործարկում ենք լուծումը։"),
                ("Հանձնում և աջակցություն", "Հանձնում ենք նախագիծը և շարունակում ենք աջակցել։"),
            ],
            "why": "Ինչու համագործակցել մեզ հետ",
            "benefits": ["Ընդլայնեք ձեր ծառայությունների փաթեթը", "Ստացեք լրացուցիչ եկամուտ", "Առանց սեփական տեխնիկական թիմ վարձելու", "Ճկուն գործընկերային գներ", "Կենտրոնացեք հաճախորդների վրա, տեխնոլոգիան մենք ենք ապահովում"],
            "trust": "Հաճախորդի հետ հարաբերությունները, գաղտնիությունը, նախագծի պատասխանատվությունները և հաղորդակցման կանոնները համաձայնեցվում են մինչև համագործակցության սկիզբը։",
            "cta_label": "Հաջորդ քայլը",
            "cta": "Եկեք կառուցենք <span>գործընկերություն</span>",
            "labels": ("Կայք", "Էլ. փոստ", "Հեռախոս", "Քաղաք"),
        },
    },
    "en": {
        "lang": "en",
        "title": "RISEUP · Agency Partnership Proposal",
        "footer": "RISEUP · Agency Partnership Proposal",
        "city": "Yerevan, Armenia",
        "cover": {
            "eyebrow": "Agency Partnership Proposal",
            "h1": "Your External Technology & Development Team.",
            "msg": "Expand Your Services. Grow Your Business. <span>We Handle the Technology.</span>",
            "desc": "We help agencies expand their digital services through websites, AI solutions, automation and custom software development.",
        },
        "p2": {
            "sec": "Who we are",
            "eyebrow": "Who we are & what we offer",
            "h2": "Technical delivery without building an in-house development team",
            "lead": "RISEUP is a technology team based in Yerevan. We build websites, AI assistants, automation and management systems. For agencies, we act as the technical delivery partner: you offer new digital services to your clients, and we handle development and implementation.",
            "note": "We deliver solutions in Armenian, Russian and English.",
            "services": [
                ("Website Development", "Multilingual corporate websites, online shops and premium 3D websites."),
                ("AI Assistants & AI Administrators", "Reply on Instagram, WhatsApp, Telegram and the website around the clock, book visits and take orders, and hand complex questions to a person."),
                ("Business Automation", "Reminders, notifications, reports and repetitive tasks handled without manual work."),
                ("CRM & Lead Management", "Every lead and customer in one place, with statuses, owners and next steps."),
                ("Online Ordering & Booking Systems", "Orders from chats and the website, online booking, restaurant menus and kitchen displays."),
                ("Dashboards & Custom Web Applications", "Management dashboards, staff apps and internal tools built around the client's processes."),
            ],
        },
        "p3": {
            "sec": "Partnership models",
            "eyebrow": "Partnership models",
            "h2": "Choose the collaboration format that suits you",
            "models": [
                {
                    "title": "White Label Partnership",
                    "sum": "Your agency sells the services under its own brand. RISEUP handles the technical development while your agency keeps the client relationship and sets its own commercial margin.",
                    "bullets": ["Your brand, your client", "We work behind your team", "Partner price plus your own margin"],
                    "you": "Client relationship, sales, pricing", "we": "Consultation, development, implementation, support",
                },
                {
                    "title": "Referral Partnership",
                    "sum": "You introduce a client to RISEUP. We handle the technical consultation and project delivery, and you receive an agreed referral commission.",
                    "bullets": ["Minimal involvement on your side", "We run the project end to end", "Agreed referral commission"],
                    "you": "Introduction to the client", "we": "Consultation, proposal, project delivery",
                },
            ],
            "you": "Your agency", "we": "RISEUP",
            "note": "Margins, referral commissions and payment terms are agreed individually with each partner.",
        },
        "p4": {
            "sec": "Our work",
            "eyebrow": "What we have built",
            "h2": "A live website and working systems we have built",
            "items": [
                ("live", "Live website", "riseup-group.com", "Our own website in three languages, with an interactive 3D scene and pages for services, examples and pricing.", "site-en.jpg", None),
                ("demo", "Demo system", "Online ordering & kitchen display", "Orders placed via QR code or the website reach the kitchen display instantly, and the customer sees the status in real time.", "kds.jpg", "dining-mobile.jpg"),
                ("demo", "Demo system", "AI assistant & management dashboard", "Messages from every channel in one inbox, AI-drafted replies approved by a staff member, and a management dashboard.", "inbox.jpg", None),
            ],
            "note": "The demo systems were developed by RISEUP and use sample data. They are not client projects; they show what we can build for your clients.",
        },
        "p5": {
            "sec": "How we work",
            "eyebrow": "How we work",
            "h2": "A clear process from client need to launch",
            "steps": [
                ("Client Opportunity", "You identify a client's need."),
                ("Requirements & Consultation", "Together we clarify the problem and requirements."),
                ("Project Proposal", "We present the scope, timeline and cost."),
                ("Development & Implementation", "We build, test and launch the solution."),
                ("Delivery & Support", "We hand over the project and continue to support it."),
            ],
            "why": "Why partner with us",
            "benefits": ["Expand your service portfolio", "Generate additional revenue", "No need to hire an internal technical team", "Flexible partner pricing", "Focus on your clients while we handle the technology"],
            "trust": "Client relationships, confidentiality, project responsibilities and communication rules are agreed upon before collaboration.",
            "cta_label": "Next step",
            "cta": "Let's Build a <span>Partnership.</span>",
            "labels": ("Website", "Email", "Phone", "City"),
        },
    },
}

PAGES = 5


def top(c, n, sec):
    return f'''<div class="top"><img src="assets/img/riseup-logo.svg" alt="RISEUP"><div class="sec"><span>{escape(sec)}</span><b>{n:02d} / {PAGES:02d}</b></div></div>'''


def foot(c):
    return f'<div class="foot"><span>{escape(c["footer"])}</span><span>{CONTACT["site"]}</span></div>'


def render(c):
    cv, p2, p3, p4, p5 = c["cover"], c["p2"], c["p3"], c["p4"], c["p5"]
    services = "".join(f'<div class="card"><div class="num">{i:02d}</div><h3>{escape(t)}</h3><p>{escape(d)}</p></div>' for i, (t, d) in enumerate(p2["services"], 1))
    models = ""
    for i, m in enumerate(p3["models"], 1):
        cls = "dark" if i == 1 else "light"
        bullets = "".join(f"<li>{escape(b)}</li>" for b in m["bullets"])
        models += f'''<div class="model {cls}"><div class="idx">{i:02d}</div><h3>{escape(m["title"])}</h3><p class="sum">{escape(m["sum"])}</p><ul>{bullets}</ul>
          <div class="roles"><div><b>{escape(p3["you"])}</b><span>{escape(m["you"])}</span></div><div><b>{escape(p3["we"])}</b><span>{escape(m["we"])}</span></div></div></div>'''
    work = ""
    for kind, tag, title, text, img, img2 in p4["items"]:
        frame = f'<div class="frame stack"><div class="shot"><img src="assets/img/{img}" alt=""></div><div class="shot"><img src="assets/img/{img2}" alt=""></div></div>' if img2 else f'<div class="frame shot"><img src="assets/img/{img}" alt=""></div>'
        work += f'<div class="ex">{frame}<span class="tag {"live" if kind == "live" else ""}">{escape(tag)}</span><h3>{escape(title)}</h3><p>{escape(text)}</p></div>'
    steps = "".join(f'<div class="step"><div class="dot">{i}</div><h4>{escape(t)}</h4><p>{escape(d)}</p></div>' for i, (t, d) in enumerate(p5["steps"], 1))
    benefits = "".join(f"<li>{escape(b)}</li>" for b in p5["benefits"])
    L = p5["labels"]
    return f'''<!doctype html>
<html lang="{c["lang"]}"><head><meta charset="utf-8"><title>{escape(c["title"])}</title><link rel="stylesheet" href="style.css"></head>
<body class="{c["lang"]}">

<section class="page cover"><div class="grid"></div><div class="glow"></div>
  <img class="mark" src="assets/img/riseup-mark-white.svg" alt="">
  <div class="pad">
    <img class="logo" src="assets/img/riseup-logo-white.svg" alt="RISEUP" style="width:auto;align-self:flex-start">
    <div class="eyebrow">{escape(cv["eyebrow"])}</div>
    <h1>{escape(cv["h1"])}</h1>
    <p class="msg">{cv["msg"]}</p>
    <p class="desc">{escape(cv["desc"])}</p>
    <div class="cfoot"><b>{CONTACT["site"]}</b><span>{escape(c["city"])}</span><span>2026</span></div>
  </div>
</section>

<section class="page"><div class="pad">
  {top(c, 2, p2["sec"])}
  <div class="intro2"><div><div class="eyebrow">{escape(p2["eyebrow"])}</div><h2>{escape(p2["h2"])}</h2></div><div><p class="lead">{escape(p2["lead"])}</p><p class="note">{escape(p2["note"])}</p></div></div>
  <div class="svc">{services}</div>
  {foot(c)}
</div></section>

<section class="page"><div class="pad">
  {top(c, 3, p3["sec"])}
  <div style="margin-top:9mm"><div class="eyebrow">{escape(p3["eyebrow"])}</div><h2>{escape(p3["h2"])}</h2></div>
  <div class="models">{models}</div>
  <p class="note" style="margin-top:6mm">{escape(p3["note"])}</p>
  {foot(c)}
</div></section>

<section class="page"><div class="pad">
  {top(c, 4, p4["sec"])}
  <div style="margin-top:9mm"><div class="eyebrow">{escape(p4["eyebrow"])}</div><h2>{escape(p4["h2"])}</h2></div>
  <div class="work">{work}</div>
  <p class="note" style="margin-top:6mm">{escape(p4["note"])}</p>
  {foot(c)}
</div></section>

<section class="page"><div class="pad">
  {top(c, 5, p5["sec"])}
  <div style="margin-top:9mm"><div class="eyebrow">{escape(p5["eyebrow"])}</div><h2>{escape(p5["h2"])}</h2></div>
  <div class="steps">{steps}</div>
  <div class="bottom">
    <div class="benefits"><h3>{escape(p5["why"])}</h3><ul>{benefits}</ul><p class="trust">{escape(p5["trust"])}</p></div>
    <div class="cta"><div class="glow"></div><h3>{escape(p5["cta_label"])}</h3><div class="big">{p5["cta"]}</div>
      <dl class="contacts"><dt>{L[0]}</dt><dd><a href="{CONTACT["site_url"]}">{CONTACT["site"]}</a></dd><dt>{L[1]}</dt><dd><a href="mailto:{CONTACT["email"]}">{CONTACT["email"]}</a></dd><dt>{L[2]}</dt><dd>{CONTACT["phone"]}</dd><dt>{L[3]}</dt><dd>{escape(c["city"])}</dd></dl>
    </div>
  </div>
  {foot(c)}
</div></section>

</body></html>'''


if __name__ == "__main__":
    for lang, c in CONTENT.items():
        out = HERE / f"proposal_{lang}.html"
        out.write_text(render(c), encoding="utf-8")
        print("wrote", out.name)
