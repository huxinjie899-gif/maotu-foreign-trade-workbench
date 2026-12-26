"""Curated zero-basis business email practice scenarios for 贸途 · 邮件实训.

This module is intentionally dependency-free. It holds:
  * eight original foreign-trade email scenarios with step-by-step coaching;
  * fill-in-the-blank exercises built from the same model emails;
  * an explainable offline writing diagnostic based on task-specific fact
    checks plus generic structure, tone and language checks.

The offline diagnostic is a practice aid, not an official English test or a
substitute for a teacher / language model review.
"""

from __future__ import annotations

import re
from typing import Any


DIMENSIONS: list[dict[str, Any]] = [
    {
        "key": "task",
        "label": "任务完成",
        "max_score": 50,
        "description": "是否写全情境要求的关键事实、承诺和下一步行动",
    },
    {
        "key": "structure",
        "label": "结构与格式",
        "max_score": 20,
        "description": "主题、称呼、分段、礼貌收尾与签名是否齐全",
    },
    {
        "key": "tone",
        "label": "语气与专业度",
        "max_score": 15,
        "description": "是否礼貌、得体、以客户为中心，避免生硬或过度随意",
    },
    {
        "key": "language",
        "label": "语言与简洁",
        "max_score": 15,
        "description": "词数、句子长度、常见错误与大小写标点",
    },
]


def S(phase: str, tag: str, title: str, model_text: str, explanation: str,
      phrases: list[tuple[str, str]], tip: str) -> dict[str, Any]:
    """Build one guided walkthrough step."""
    return {
        "phase": phase,
        "tag": tag,
        "title": title,
        "model_text": model_text,
        "explanation": explanation,
        "phrases": [{"en": en, "zh": zh} for en, zh in phrases],
        "tip": tip,
    }


RAW_SCENARIOS: list[dict[str, Any]] = []

# ===========================================================================
# 1. Inquiry → quotation
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "inquiry_quote",
    "title": "回复德国客户询盘并报价",
    "title_en": "Reply to an inquiry with a quotation",
    "level": "入门",
    "level_key": "starter",
    "icon": "mail",
    "tag": "询盘回复 · 报价",
    "minutes": 12,
    "min_words": 85,
    "max_words": 150,
    "summary": "收到竹纤维收纳盒询价：先感谢，再给出清晰报价，最后问清数量与目的港。",
    "tone": "专业、热情、简洁；先回应客户需求，再给事实与报价，并主动推进下一步。",
    "customer": {"company": "Nordlicht Home GmbH", "contact": "Anna Weber", "country": "德国", "salutation": "Ms. Weber"},
    "context": "德国客户 Anna Weber 发来询盘，计划采购 6 件套竹纤维收纳盒，初步意向 3,000 套，并希望使用 FSC 认证的纸质包装。你需要今天回复一封英文邮件，给出报价并推动客户确认下一步。",
    "brief": [
        {"label": "客户", "value": "Anna Weber · Nordlicht Home GmbH（德国）"},
        {"label": "产品", "value": "6-Piece Bamboo Fiber Storage Box Set"},
        {"label": "数量", "value": "3,000 sets"},
        {"label": "报价", "value": "USD 9.50 per set, FOB Ningbo"},
        {"label": "起订量", "value": "MOQ 1,000 sets"},
        {"label": "交期", "value": "收到定金并确认包装稿后 25–30 天"},
        {"label": "付款", "value": "30% T/T 定金，70% 尾款发货前付清"},
        {"label": "包装", "value": "FSC 认证纸盒，可印客户 Logo"},
        {"label": "有效期", "value": "报价有效期至 2027 年 1 月 15 日"},
        {"label": "还要确认", "value": "目标采购数量与目的港（用于准备 CIF 报价）"},
    ],
    "objective": "感谢客户询盘，清晰给出价格与关键交易条件，说明报价有效期，并请客户确认目标数量与目的港。",
    "steps": [
        S("主题", "结构", "主题：产品 + 报价，一眼看懂",
          "Subject: Quotation for 6-Piece Bamboo Fiber Storage Box Set – FSC-Certified Packaging",
          "客户每天会收到很多供应商邮件。主题里写清「是什么产品」和「这封邮件的目的」，对方才会优先打开。回复客户来信时通常保留 Re:，让邮件自然归入同一对话。",
          [("Quotation for [Product] – [Key Feature]", "关于某产品的报价——某核心卖点")],
          "避免只写 Quotation 或 Hello；产品名和关键卖点比公司口号更有用。"),
        S("称呼", "结构", "称呼：用对客户的头衔与姓氏",
          "Dear Ms. Weber,",
          "第一次正式联系通常用 Dear + 尊称 + 姓氏。客户是 Anna Weber，因此称 Ms. Weber；不要直接写全名，也不要用 Dear friend。等对方说 You can call me Anna，再改为 Hi Anna。",
          [("Dear Ms. [Last Name],", "尊敬的……女士（首次正式联系）"), ("Dear Mr. [Last Name],", "尊敬的……先生")],
          "务必核对姓氏拼写；如果不确定对方性别或称呼，可用 Dear Anna Weber,，不要猜。"),
        S("开场", "用语", "开场：感谢询盘 + 点明写信目的",
          "Thank you for your inquiry about our 6-piece bamboo fiber storage box set. We are pleased to send you our quotation and share how we can support your FSC packaging requirement.",
          "第一段只做三件事：感谢来信、点明产品、说明这封邮件在做什么。第二句主动回应客户的 FSC 包装需求，让对方感到你读懂了询盘，而不是群发模板。",
          [("Thank you for your inquiry about [product].", "感谢您对某产品的询盘。"), ("We are pleased to send you our quotation.", "我们很高兴向您发送报价。"), ("We are glad to support your requirement for [need].", "我们很乐意支持您在……方面的需求。")],
          "询盘里客户特别提到的认证、包装或市场，最好在开场或正文中明确回应一次。"),
        S("报价细节", "细节", "正文：用项目符号把数字和条件列清",
          "Here is our quotation for 3,000 sets:\n- Unit price: USD 9.50 per set, FOB Ningbo\n- MOQ: 1,000 sets\n- Lead time: 25–30 days after receipt of deposit and approval of artwork\n- Payment terms: 30% T/T deposit, 70% balance before shipment\n- Packaging: FSC-certified paper boxes with your logo",
          "这段是邮件的核心。报价不能只写一个数字：要写清单价、单位、币种和贸易术语（FOB Ningbo），再补充 MOQ、交期、付款与包装。用项目符号比挤成一段更不容易看漏。",
          [("Unit price: USD [price] per [unit], FOB [port]", "单价：每……多少美元，FOB 某港"), ("Lead time: [x] days after receipt of deposit and approval of artwork", "交期：收到定金并确认稿件后若干天"), ("Payment terms: 30% T/T deposit, 70% balance before shipment", "付款条件：30% 电汇定金，70% 发货前付清")],
          "数字必须和报价表一致；交期要写清从什么时候起算，否则 25 天和 35 天都可能被理解。"),
        S("有效期", "细节", "报价保护：写清报价有效期",
          "This quotation is valid until 15 January 2027.",
          "原材料、汇率和海运费都会变化。写明有效期既保护自己，也给客户一个合理的决策时间。日期用完整写法，避免 01/02 这类英美格式歧义。",
          [("This quotation is valid until [date].", "本报价有效期至某日。"), ("Prices are subject to change after [date].", "某日后价格可能调整。")],
          "有效期不是催命符，只是专业地说明价格什么时候需要重新确认。"),
        S("行动请求", "用语", "结尾前：提出具体、容易回答的下一步",
          "To prepare an accurate CIF quotation, could you please confirm your target order quantity and destination port?",
          "好的商务邮件一定要有明确的下一步。这里客户要的是 FOB 报价，但你主动说明「为了给您准确的 CIF 报价」，再问数量和目的港，既专业又推动成交。",
          [("To prepare an accurate CIF quotation, could you please confirm your target order quantity and destination port?", "为准备准确的 CIF 报价，能否确认目标数量和目的港？"), ("Could you please confirm [item] by [date]?", "能否请在某个日期前确认某事？")],
          "问题要具体、尽量少；不要只写 Do you have any questions?，那等于把下一步又交回给客户。"),
        S("结尾与签名", "结构", "收尾：礼貌结束 + 专业签名",
          "Please let me know if you have any questions. I look forward to hearing from you.\n\nBest regards,\n[Your Name]\nExport Sales Intern | [Your Company]",
          "最后一句表示愿意解答问题，并期待回复。空一行后写 Best regards,，再签名。实习生的职位可以诚实写 Export Sales Intern；签名应包含姓名、职位、公司与联系方式。",
          [("Please let me know if you have any questions.", "如有任何问题，请告诉我。"), ("I look forward to hearing from you.", "期待您的回复。"), ("Best regards,", "此致敬礼（常用商务结束语）")],
          "I look forward to + 动名词：hearing from you。不要把签名塞进最后一句正文里。"),
    ],
    "fill_blanks": [
        {"answer": "Thank you for your inquiry", "accepts": ["thank you for your enquiry", "thank you for inquiring"], "hint": "感谢客户询盘的礼貌开头（5 个词）"},
        {"answer": "USD 9.50 per set", "accepts": ["usd 9.5 per set", "$9.50 per set", "$9.5 per set"], "hint": "每套 9.50 美元的单价"},
        {"answer": "FOB Ningbo", "accepts": ["fob, ningbo"], "hint": "贸易术语与装运港：宁波港船上交货"},
        {"answer": "25–30 days", "accepts": ["25-30 days", "25 to 30 days", "25—30 days"], "hint": "交期：25 到 30 天"},
        {"answer": "30% T/T deposit", "accepts": ["30% tt deposit", "30% t/t deposit", "30% t t deposit", "30% deposit"], "hint": "预付款：30% 电汇定金"},
        {"answer": "valid until", "accepts": ["valid through", "valid till"], "hint": "报价有效期到……（两个词）"},
        {"answer": "destination port", "accepts": ["port of destination", "destination"], "hint": "需要客户确认的目的港"},
    ],
    "task_checks": [
        {"id": "purpose", "label": "感谢询盘并说明写信目的", "any_of": [r"\bthank(?:s| you)\b[\s\S]{0,80}\b(?:inquiry|enquiry|interest|email|message|contact)\b", r"\b(?:we appreciate|are pleased to receive)\b[\s\S]{0,60}\b(?:inquiry|enquiry)\b"], "tip": "开头先感谢客户询盘，并表明你在回复报价。"},
        {"id": "subject", "label": "主题点明产品与报价目的", "any_of": [r"(?=[\s\S]*\b(?:quotation|quote|offer|pricing)\b)(?=[\s\S]*\b(?:bamboo|storage|box|packaging)\b)[\s\S]+"], "tip": "主题建议包含 Quotation 与具体产品名，例如 Quotation for Bamboo Storage Box Set。"},
        {"id": "price", "label": "报出 3,000 套的价格 USD 9.50/套", "all_of": [r"\b3[,.]?000\b", r"(?:\bUSD\s*|\$)\s*9\.50?\b"], "tip": "写清数量 3,000 sets 和单价 USD 9.50 per set。"},
        {"id": "incoterm", "label": "写明贸易术语 FOB Ningbo", "any_of": [r"\bFOB\s+Ningbo\b"], "tip": "报 FOB 价时一定要同时写明装运港：FOB Ningbo。"},
        {"id": "moq", "label": "说明 MOQ 为 1,000 套", "any_of": [r"\bMOQ\b[\s\S]{0,25}1[,.]?000\b", r"\bminimum order(?: quantity)?\b[\s\S]{0,30}1[,.]?000\b", r"1[,.]?000\s+(?:sets?|units?|pieces?)\s+(?:is|as)\s+(?:our\s+)?(?:MOQ|minimum)"], "tip": "补充最小起订量：MOQ: 1,000 sets。"},
        {"id": "lead_time", "label": "交期 25–30 天，并说明起算条件", "all_of": [r"\b25\s*(?:-|–|—|to)\s*30\s*(?:working\s+)?days\b", r"(?:deposit|payment|artwork|approv|confirm)"], "tip": "写清 25–30 days，并说明是在收到定金并确认包装稿之后起算。"},
        {"id": "payment", "label": "付款方式：30% 定金 + 70% 尾款", "all_of": [r"\b30\s*%", r"\b70\s*%", r"(?:T/T|telegraphic transfer|wire transfer|bank transfer|deposit|balance)"], "tip": "写明付款条件：30% T/T deposit, 70% balance before shipment。"},
        {"id": "packaging", "label": "回应客户 FSC 包装需求", "all_of": [r"\bFSC\b", r"(?:packag|box|paper|certif)"], "tip": "客户特别提到 FSC 包装，请在正文回应：FSC-certified paper boxes。"},
        {"id": "validity", "label": "说明报价有效期", "any_of": [r"\bvalid\s+(?:until|through|till|for)\b", r"\b(?:quotation|quote|offer)\b[\s\S]{0,35}\b(?:valid|open)\b[\s\S]{0,25}\b(?:until|through|till|for)\b", r"\b(?:quotation|quote|offer)\b[\s\S]{0,30}\bvalidity\b"], "tip": "告诉客户报价有效期，例如 This quotation is valid until 15 January 2027。"},
        {"id": "next_step", "label": "请客户确认目标数量与目的港（CIF 报价）", "all_of": [r"\bCIF\b", r"(?:quantit|qty)", r"(?:destination\s+port|port\s+of\s+destination|destination|which\s+port)"], "tip": "结尾提出明确下一步：询问目标数量和目的港，以便准备准确的 CIF 报价。"},
    ],
})

# ===========================================================================
# 2. Order confirmation + PI
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "order_confirm",
    "title": "确认订单并发送形式发票 PI",
    "title_en": "Confirm an order and send the proforma invoice",
    "level": "入门",
    "level_key": "starter",
    "icon": "receipt",
    "tag": "订单确认 · PI",
    "minutes": 12,
    "min_words": 80,
    "max_words": 160,
    "summary": "美国客户确认咖啡杯订单：把关键条款复述准确，附上 PI，并说清签署与定金后的安排。",
    "tone": "感谢、准确、让人安心；用复述确认订单细节，并明确告诉客户下一步做什么、何时完成。",
    "customer": {"company": "Harbor & Pine Retail", "contact": "Ethan Brooks", "country": "美国", "salutation": "Mr. Brooks"},
    "context": "美国客户 Ethan Brooks 确认了 50,000 只可降解牛皮纸咖啡杯的订单。你需要回复一封订单确认邮件，附上形式发票（PI），请客户签署回传并安排定金，同时说明收到定金后的下一步。",
    "brief": [
        {"label": "客户", "value": "Ethan Brooks · Harbor & Pine Retail（美国）"},
        {"label": "订单号", "value": "HP-2027-039"},
        {"label": "形式发票号", "value": "PI-2027-118"},
        {"label": "产品 / 数量", "value": "Compostable Kraft Paper Coffee Cups (12 oz) · 50,000 pieces"},
        {"label": "订单总额", "value": "USD 42,000.00, FOB Shanghai"},
        {"label": "付款条件", "value": "30% T/T 定金 USD 12,600.00；70% 尾款 USD 29,400.00 发货前付清"},
        {"label": "预计交货", "value": "2027 年 2 月 28 日，海运"},
        {"label": "PI 回传截止", "value": "2027 年 1 月 8 日前签署回传"},
        {"label": "收到定金后", "value": "2 个工作日内发出排产计划"},
    ],
    "objective": "感谢并确认订单，准确复述产品、数量、金额、付款与交期，请客户在截止日前签署回传 PI，并说明收到定金后的下一步。",
    "steps": [
        S("主题", "结构", "主题：订单确认 + PI 编号，直接点题",
          "Subject: Order Confirmation – HP-2027-039 | PI No. PI-2027-118 for Your Signature",
          "订单类邮件最好把订单号和核心单据写进主题。客户一眼就能判断这是需要他签署的订单确认邮件，而不是普通聊天。",
          [("Order Confirmation – [Order No.]", "订单确认——某订单号"), ("PI No. [Number] for Your Signature", "待您签署的形式发票号")],
          "订单号、PI 编号要逐字符核对；编号错误比语法错误更严重。"),
        S("称呼", "结构", "称呼：用客户熟悉的正式称呼",
          "Dear Mr. Brooks,",
          "Ethan Brooks 是美国客户，这里用 Mr. Brooks。称呼后要写逗号。如果此前对方已经说可以直呼其名，再改用 Dear Ethan, 或 Hi Ethan,。",
          [("Dear Mr. Brooks,", "尊敬的 Brooks 先生"), ("Dear Ms. [Last Name],", "尊敬的……女士")],
          "不要在 Mr. 后面再写全名，如 Dear Mr. Ethan Brooks；姓和名不要写反。"),
        S("开场", "用语", "开场：感谢确认 + 说明邮件内容",
          "Thank you for confirming your order with us. We are pleased to confirm the details of Order HP-2027-039 as follows:",
          "先用一句感谢建立积极氛围，再说明这封邮件将复述订单细节。as follows 后面通常会接项目符号列表。",
          [("Thank you for confirming your order with us.", "感谢您向我们确认订单。"), ("We are pleased to confirm the details of [Order No.] as follows:", "我们很高兴确认某订单的详情如下：")],
          "确认订单不是再推销一轮；重点是准确、清晰、可核对。"),
        S("订单明细", "细节", "正文：用项目符号复述核心条款",
          "Here are the key details of your order:\n- Product: Compostable Kraft Paper Coffee Cups (12 oz)\n- Quantity: 50,000 pieces\n- Total amount: USD 42,000.00, FOB Shanghai\n- Payment terms: 30% T/T deposit (USD 12,600.00), 70% balance (USD 29,400.00) before shipment\n- Estimated delivery: 28 February 2027, by sea freight",
          "把产品、数量、总金额、付款、交期全部写出来，让客户不需要翻附件也能核对。金额要带币种，最好同时写出定金和尾款的具体数字，避免后续争议。",
          [("Quantity: [qty] pieces", "数量：……只/件"), ("Total amount: USD [amount], FOB [port]", "总金额：……美元，FOB 某港"), ("Estimated delivery: [date], by sea freight", "预计交货：某日，海运")],
          "英文日期 28 February 2027 与美式 February 28, 2027 都可以；一封信里保持统一。"),
        S("行动请求", "细节", "关键一步：请客户签署回传 PI，并说明收到定金后做什么",
          "Please review, sign and return the attached Proforma Invoice (PI No. PI-2027-118) by 8 January 2027. Once we receive the deposit, we will arrange production and send you the production schedule within two business days.",
          "这封邮件不是只让客户知道订单确认了，还要推动行动：review → sign → return，三个动作写清，并加截止日。第二句说明收到定金后的承诺和时间，让客户放心。",
          [("Please review, sign and return the attached [document] by [date].", "请在某个日期前审阅、签署并回传附件。"), ("Once we receive the deposit, we will arrange production.", "收到定金后，我们将安排生产。"), ("We will send you [item] within two business days.", "我们会在两个工作日内发送……")],
          "once = 一……就……；within two business days 表示两个工作日内，不要和 two days 混用。"),
        S("核对与感谢", "用语", "核对提醒 + 感谢合作，让客户安心",
          "If you notice any discrepancy in the invoice, please let us know before signing so that we can correct it promptly. We appreciate your order and look forward to a smooth cooperation.",
          "主动请客户发现不一致时先联系你，体现细致和负责。最后感谢订单并期待顺利合作，语气真诚即可，不用夸张。",
          [("If you notice any discrepancy, please let us know before signing.", "如发现任何不一致，请在签署前告诉我们。"), ("We appreciate your order.", "感谢您的订单。"), ("We look forward to a smooth cooperation.", "期待合作顺利。")],
          "discrepancy 是“不一致、差错”，常用于单据核对；promptly 表示及时地。"),
        S("签名", "结构", "签名：写清姓名、职位与公司",
          "Best regards,\n[Your Name]\nExport Sales Coordinator | [Your Company]",
          "结束语与签名之间空一行。订单确认属于正式商务邮件，用 Best regards, 很稳妥；签名中职位可以写 Export Sales Coordinator 或 Export Sales Intern。",
          [("Best regards,", "此致敬礼"), ("[Your Name] | [Job Title] | [Company]", "姓名、职位、公司")],
          "签名不必很长，但要让客户知道在跟谁沟通、如何联系你。"),
    ],
    "fill_blanks": [
        {"answer": "Thank you for confirming your order", "accepts": ["thank you for confirming the order", "thanks for confirming your order"], "hint": "感谢客户确认订单的礼貌开头（6 个词）"},
        {"answer": "Proforma Invoice", "accepts": ["pro forma invoice", "PI"], "hint": "形式发票的英文名称（两个词，首字母大写）"},
        {"answer": "50,000 pieces", "accepts": ["50000 pieces", "50,000 pcs", "50,000 units"], "hint": "订购数量：50,000 只"},
        {"answer": "USD 42,000.00", "accepts": ["usd 42,000", "usd 42000", "$42,000", "$42,000.00", "$42000"], "hint": "订单总金额：42,000 美元"},
        {"answer": "FOB Shanghai", "accepts": ["fob, shanghai"], "hint": "贸易术语与装运港：上海港船上交货"},
        {"answer": "8 January 2027", "accepts": ["8 jan 2027", "january 8, 2027", "january 8 2027", "08 january 2027"], "hint": "PI 签署回传的截止日期：2027 年 1 月 8 日"},
        {"answer": "within two business days", "accepts": ["within 2 business days", "in two business days", "within two working days"], "hint": "收到定金后，两个工作日内发出排产计划"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题点明订单确认并含订单号", "any_of": [r"(?=[\s\S]*HP-2027-039)(?=[\s\S]*\b(?:order confirmation|confirm(?:ing)? (?:the )?order|order confirm)\b)[\s\S]+"], "tip": "主题可写 Order Confirmation – HP-2027-039，并加上 PI 编号。"},
        {"id": "confirm_purpose", "label": "感谢客户确认并表示确认订单", "any_of": [r"\bthank(?:s| you)\b[\s\S]{0,70}\bconfirm", r"\b(?:we are pleased|glad|happy) to confirm\b"], "tip": "开头先感谢客户确认订单，并说明你在确认订单细节。"},
        {"id": "product_qty", "label": "写明产品与数量 50,000 pieces", "all_of": [r"(?:coffee\s*cups?|coffee cup|kraft paper cups?)", r"\b50[,.]?000\s*(?:pieces?|pcs|units?)\b"], "tip": "写明 Compostable Kraft Paper Coffee Cups (12 oz)，数量 50,000 pieces。"},
        {"id": "total", "label": "写明订单总额 USD 42,000.00", "any_of": [r"(?:USD\s*|\$)\s*42[,.]?000(?:\.00)?\b"], "tip": "订单总额为 USD 42,000.00，记得写币种。"},
        {"id": "incoterm", "label": "写明贸易术语 FOB Shanghai", "any_of": [r"\bFOB\s+Shanghai\b"], "tip": "贸易术语要写完整：FOB Shanghai。"},
        {"id": "payment", "label": "说明 30% 定金与 70% 尾款的付款条件", "all_of": [r"\b30\s*%", r"\b70\s*%", r"(?:deposit|down payment)", r"(?:balance|before shipment)"], "tip": "写明 30% T/T deposit 与 70% balance before shipment，最好带上定金和尾款金额。"},
        {"id": "delivery", "label": "说明预计交货日 2027 年 2 月 28 日", "any_of": [r"\b28\s+(?:February|Feb\.?)\s+2027\b", r"\bFebruary\s+28,?\s+2027\b", r"\b2027-02-28\b"], "tip": "交期为 28 February 2027，海运可写 by sea freight。"},
        {"id": "pi_action", "label": "请客户在 1 月 8 日前审阅、签署并回传 PI", "all_of": [r"\b(?:proforma|pro forma|PI)\b", r"(?:sign|signed)", r"(?:return|send back|email back)", r"(?:8\s+(?:January|Jan\.?)\s+2027|January\s+8,?\s+2027|2027-01-08)"], "tip": "明确请客户 review, sign and return the attached PI，并写明截止日期 8 January 2027。"},
        {"id": "next_step", "label": "说明收到定金后安排生产并发送排产计划", "any_of": [r"\b(?:once|after|when)\b[\s\S]{0,45}\bdeposit\b[\s\S]{0,120}\b(?:arrange production|production schedule|start production)\b", r"\b(?:receive|receipt)\b[\s\S]{0,35}\bdeposit\b[\s\S]{0,130}\b(?:arrange production|production schedule|start production)\b"], "tip": "告诉客户 Once we receive the deposit, we will arrange production and send the production schedule within two business days。"},
    ],
})

# ===========================================================================
# 3. Production progress update
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "production_update",
    "title": "向客户更新生产进度",
    "title_en": "Send a production progress update",
    "level": "入门",
    "level_key": "starter",
    "icon": "clipboardCheck",
    "tag": "生产跟进 · 进度更新",
    "minutes": 10,
    "min_words": 85,
    "max_words": 150,
    "summary": "客户等排产消息：用完成数量、质检结果、完工日和下一步，让客户真正安心。",
    "tone": "主动、透明、让人安心；用事实、数字和日期代替模糊的 in progress。",
    "customer": {"company": "Oasis Living Trading LLC", "contact": "Layla Al Mansoori", "country": "阿联酋", "salutation": "Ms. Al Mansoori"},
    "context": "阿联酋客户 Layla Al Mansoori 下单采购黄铜香薰炉礼盒，已经支付定金，目前正在生产。你需要主动发一封进度更新邮件，让客户知道做到哪一步、质量如何、何时完工以及下一步安排。",
    "brief": [
        {"label": "客户", "value": "Layla Al Mansoori · Oasis Living Trading LLC（阿联酋）"},
        {"label": "订单号", "value": "OL-2027-036"},
        {"label": "产品 / 数量", "value": "Brass Incense Burner Gift Sets · 1,200 sets"},
        {"label": "当前进度", "value": "已组装 780 套，共 1,200 套（65%）"},
        {"label": "质量情况", "value": "2027 年 1 月 4 日完成制程检验；尺寸与表面处理符合确认样"},
        {"label": "预计完工", "value": "2027 年 1 月 16 日"},
        {"label": "下一步", "value": "最终检验（final inspection）与订舱确认（booking confirmation）"},
        {"label": "预计交货", "value": "2027 年 2 月 18 日，CIF Jebel Ali，目前按计划进行"},
        {"label": "完工后再发", "value": "成品照片与包装细节"},
    ],
    "objective": "主动更新生产进度：说明已完成数量与比例、质检结果、预计完工日和下一步；确认仍按计划交货，并告诉客户完工后会发送成品照片与包装细节。",
    "steps": [
        S("主题", "结构", "主题：订单 + 进度 + 结论，先让客户安心",
          "Subject: Production Update – OL-2027-036 | 65% Completed, On Schedule",
          "进度邮件主题可以直接写「已完成 65%，按计划进行」。客户还没点开正文，就知道这不是坏消息。On Schedule 是常见表达：按计划进行。",
          [("Production Update – [Order No.]", "生产进度更新——某订单"), ("[65]% Completed, On Schedule", "已完成 65%，按计划推进")],
          "如果进度落后，主题就要诚实调整，例如 Updated Completion Date；不要报喜不报忧。"),
        S("称呼", "结构", "称呼：尊重客户的姓名习惯",
          "Dear Ms. Al Mansoori,",
          "Layla Al Mansoori 来自阿联酋，这里按姓氏 Al Mansoori 称呼。对首次或正式沟通，使用带尊称的称呼更稳妥；如果客户之前已用名字签名或说可以直呼其名，再用 Hi Layla,。",
          [("Dear Ms. Al Mansoori,", "尊敬的 Al Mansoori 女士"), ("Hi Layla,", "嗨 Layla（已建立熟悉关系后）")],
          "如果客户的姓氏包含 Al、El、de、van 等前缀，应整体保留并核对大写习惯。"),
        S("开场", "用语", "开场：一句话说明为什么写这封邮件",
          "I am writing to update you on the production progress of Order OL-2027-036.",
          "进度邮件开场不用寒暄很长。I am writing to update you on... 直接、礼貌、专业，让客户马上知道主题。",
          [("I am writing to update you on the production progress of [Order No.].", "我写信向您更新某订单的生产进度。"), ("I am writing to update you on [topic].", "我写信向您更新……的情况。")],
          "update someone on something，介词用 on；不要写成 update you the progress。"),
        S("进度数据", "细节", "正文：用数字和日期汇报进度、质检和完工日",
          "- Current status: 780 of 1,200 gift sets have been assembled (65%).\n- Quality status: The in-line inspection was completed on 4 January 2027, and the dimensions and finish meet the approved sample.\n- Estimated completion date: 16 January 2027.\n- Next step: Final inspection and booking confirmation.",
          "不要只说 We are still producing。用项目符号列出：已完成多少、质检日期与结果、预计完工日、下一步。780 of 1,200 表示 1,200 套中的 780 套；in-line inspection 是生产过程中的制程检验。",
          [("[780] of [1,200] units have been assembled ([65]%).", "1,200 件中已完成组装 780 件（65%）。"), ("The in-line inspection was completed on [date].", "制程检验已于某日完成。"), ("The [items] meet the approved sample.", "产品符合已确认样。")],
          "进度百分比要算对：780 ÷ 1,200 = 65%。数字、日期和比例必须与生产部门提供的信息一致。"),
        S("交期承诺", "细节", "给客户确定性：仍然按计划交货，并说明后续会发什么",
          "At present, the order remains on schedule for delivery by 18 February 2027. We will send you photos of the finished goods and packing details once production is complete.",
          "汇报完现状后，要明确回答客户最关心的问题：会不会影响交期。remains on schedule 表示目前仍按计划；同时告诉客户完工后会主动发送成品照片和包装细节，减少对方追问。",
          [("At present, the order remains on schedule for delivery by [date].", "目前订单仍按计划在某日前交货。"), ("We will send you photos of the finished goods once production is complete.", "生产完成后我们会发送成品照片。"), ("We will keep you updated.", "我们会持续向您更新进展。")],
          "只承诺你确认过的信息。若交期有风险，应尽早告知新日期和方案，而不是等客户来问。"),
        S("结尾", "用语", "结尾：简洁、开放，但不制造额外问题",
          "Please let me know if you have any questions or need any further information.",
          "礼貌地表示愿意提供更多信息即可。进度邮件的目的已经完成，不必突然在结尾追加促销或新问题。",
          [("Please let me know if you have any questions.", "如有问题请告诉我。"), ("Please let me know if you need any further information.", "如需更多信息请告诉我。")],
          "any further information 中 further 表示“更多的”；不要漏掉 any。"),
        S("签名", "结构", "签名：跟单员的专业落款",
          "Best regards,\n[Your Name]\nMerchandiser | [Your Company]",
          "跟单员常用 Merchandiser 或 Order Follow-up Specialist 表示职位。即使你是实习生，也建议写真实职位或 [Your Name]，不要虚构资深头衔。",
          [("Best regards,", "此致敬礼"), ("Merchandiser | [Your Company]", "跟单员 | 公司名")],
          "签名后不要加 PS 或表情符号；统一、干净即可。"),
    ],
    "fill_blanks": [
        {"answer": "update you on the production progress", "accepts": ["update you on production progress", "update you on the progress of production"], "hint": "向您更新……的生产进度（5 个词）"},
        {"answer": "780 of 1,200", "accepts": ["780 of 1200", "780/1,200", "780/1200"], "hint": "已组装数量与总数：1,200 套中的 780 套"},
        {"answer": "in-line inspection", "accepts": ["in line inspection", "inline inspection"], "hint": "生产过程中的制程检验"},
        {"answer": "16 January 2027", "accepts": ["16 jan 2027", "january 16, 2027", "january 16 2027"], "hint": "预计完工日：2027 年 1 月 16 日"},
        {"answer": "remains on schedule", "accepts": ["is on schedule", "is still on schedule", "remains on track"], "hint": "仍按计划进行（3 个词）"},
        {"answer": "finished goods", "accepts": ["finished products"], "hint": "成品（两个词）"},
        {"answer": "booking confirmation", "accepts": ["space booking confirmation"], "hint": "订舱确认（两个词）"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题点明生产进度更新并含订单号", "any_of": [r"(?=[\s\S]*OL-2027-036)(?=[\s\S]*\b(?:production|progress|manufactur)\w*\b)[\s\S]+"], "tip": "主题可写 Production Update – OL-2027-036 | 65% Completed, On Schedule。"},
        {"id": "purpose", "label": "开场说明来信目的是更新生产进度", "any_of": [r"\b(?:update|inform|let you know)\b[\s\S]{0,70}\b(?:production|manufactur|progress)\b", r"\b(?:production|manufacturing) (?:update|progress)\b"], "tip": "用 I am writing to update you on the production progress of Order OL-2027-036 直接开场。"},
        {"id": "progress", "label": "报告已完成 780/1,200 套（65%）", "any_of": [r"\b780\b[\s\S]{0,25}\b1[,.]?200\b", r"\b1[,.]?200\b[\s\S]{0,30}\b780\b", r"\b780\b[\s\S]{0,40}\b65\s*%"], "tip": "用数字汇报进度：780 of 1,200 gift sets (65%) have been assembled。"},
        {"id": "quality", "label": "说明 1 月 4 日完成制程检验，结果符合确认样", "all_of": [r"(?:in-?line inspection|quality (?:inspection|check)|inspection)", r"(?:4\s+(?:January|Jan\.?)\s+2027|January\s+4,?\s+2027|2027-01-04)", r"(?:meet|met|match|passed|conform|approved sample)"], "tip": "写明 The in-line inspection was completed on 4 January 2027, and the dimensions and finish meet the approved sample。"},
        {"id": "completion", "label": "预计 2027 年 1 月 16 日完工", "any_of": [r"\b16\s+(?:January|Jan\.?)\s+2027\b", r"\bJanuary\s+16,?\s+2027\b", r"\b2027-01-16\b"], "tip": "写明预计完工日：Estimated completion date: 16 January 2027。"},
        {"id": "next_step", "label": "说明下一步是最终检验与订舱确认", "all_of": [r"(?:final inspection|final quality inspection|final check)", r"(?:booking confirmation|confirm (?:the )?booking|book(?:ing)? (?:the )?space|space booking)"], "tip": "下一步写清：Final inspection and booking confirmation。"},
        {"id": "delivery", "label": "明确仍按计划在 2027 年 2 月 18 日交货", "all_of": [r"(?:on schedule|on track|on time|as planned)", r"(?:18\s+(?:February|Feb\.?)\s+2027|February\s+18,?\s+2027|2027-02-18)"], "tip": "告诉客户 At present, the order remains on schedule for delivery by 18 February 2027。"},
        {"id": "followup_docs", "label": "承诺完工后发送成品照片和包装细节", "any_of": [r"\b(?:photos?|pictures?|images?)\b[\s\S]{0,65}\b(?:finished goods|finished products|packing|packaging|goods)\b", r"\b(?:packing|packaging) details?\b[\s\S]{0,60}\b(?:photos?|pictures?|images?)\b", r"\b(?:finished goods|finished products)\b[\s\S]{0,60}\b(?:photos?|pictures?|images?)\b"], "tip": "可写 We will send you photos of the finished goods and packing details once production is complete。"},
    ],
})

# ===========================================================================
# 4. Polite balance payment reminder
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "payment_reminder",
    "title": "礼貌提醒客户支付尾款",
    "title_en": "Send a polite balance payment reminder",
    "level": "进阶",
    "level_key": "grow",
    "icon": "wallet",
    "tag": "回款催收 · 得体坚定",
    "minutes": 13,
    "min_words": 100,
    "max_words": 175,
    "summary": "尾款已过到期日 4 天：先给事实与金额，再给明确行动和截止时间，不卑微也不指责。",
    "tone": "礼貌但明确、坚定而不失温度；先陈述事实与金额，再给出具体行动，并强调收款安全。",
    "customer": {"company": "Pacific Bloom Pty Ltd", "contact": "Chloe Nguyen", "country": "澳大利亚", "salutation": "Ms. Nguyen"},
    "context": "澳大利亚客户 Chloe Nguyen 的订单尾款已超过约定到期日 4 天，财务还没有查到入账。货已备好，收到尾款后才能安排订舱发货。你需要发第一封书面催款提醒：保持礼貌，但金额、到期日与期望行动必须清楚。",
    "brief": [
        {"label": "客户", "value": "Chloe Nguyen · Pacific Bloom Pty Ltd（澳大利亚）"},
        {"label": "订单号", "value": "PB-2027-042"},
        {"label": "产品", "value": "Soy Wax Aroma Gift Sets · 1,500 sets"},
        {"label": "订单总额", "value": "USD 21,600.00"},
        {"label": "已收定金", "value": "30% 定金 USD 6,480.00，已于 2026 年 12 月 15 日到账"},
        {"label": "未收尾款", "value": "70% 尾款 USD 15,120.00"},
        {"label": "约定到期日", "value": "2027 年 1 月 8 日（现已逾期 4 天）"},
        {"label": "希望客户", "value": "2027 年 1 月 14 日前确认预计付款日期；若已付，请发银行水单"},
        {"label": "收到尾款后", "value": "立即安排订舱发货"},
        {"label": "安全提醒", "value": "仅使用商业发票上的银行信息；如收到变更账户要求，须先电话核实"},
        {"label": "附件", "value": "Commercial Invoice 与 Packing List"},
    ],
    "objective": "礼貌提醒客户尾款 USD 15,120.00 已于 2027 年 1 月 8 日到期，说明款项构成，请对方在 1 月 14 日前确认预计付款日或发送银行水单，并说明收款后的安排与账户安全提醒。",
    "steps": [
        S("主题", "结构", "主题：写清是提醒、哪笔订单、多少金额",
          "Subject: Payment Reminder – Balance of USD 15,120 for Order PB-2027-042",
          "催款邮件不能只写 Payment 或 Question。主题要点明三件事：这是付款提醒、尾款金额、对应订单号。这样客户财务也能快速识别。",
          [("Payment Reminder – Balance of USD [amount] for Order [Order No.]", "付款提醒——某订单尾款多少美元"), ("Friendly Reminder: Outstanding Balance for [Order No.]", "友好提醒：某订单未结余款")],
          "语气要专业，不要用 Final Warning、Urgent!!! 这类一开始就对抗的标题；除非已多次沟通无果。"),
        S("称呼", "结构", "称呼：保持原来的专业称呼",
          "Dear Ms. Nguyen,",
          "即使是在催款，也不要突然变得生硬或亲密。沿用之前合作时的正式称呼 Ms. Nguyen，保持礼貌与专业。",
          [("Dear Ms. Nguyen,", "尊敬的 Nguyen 女士"), ("Dear [First Name],", "如果此前已建立熟悉关系，可用对方名字")],
          "催款时更要注意称呼与拼写，避免让对方觉得你情绪化。"),
        S("开场", "用语", "开场：先暖一句，再准确陈述事实",
          "I hope you are having a good week. I am writing to remind you that the balance payment of USD 15,120.00 for Order PB-2027-042 was due on 8 January 2027.",
          "用一句自然的问候缓和气氛，然后直接陈述客观事实：尾款金额、订单号、应到期日。用 was due on 表示“本应于某日到期”，比 You must pay now 更专业。",
          [("I am writing to remind you that [fact].", "我写信提醒您……"), ("The balance payment of USD [amount] was due on [date].", "尾款多少美元已于某日到期。"), ("According to our records, ...", "根据我们的记录……")],
          "陈述事实而不是指责人品。不要写 You forgot to pay 或 You are late；说 payment was due on... 就足够明确。"),
        S("款项构成", "细节", "说明背景：尾款占 70%，定金已到账",
          "The balance represents the remaining 70% of the order value. The 30% deposit of USD 6,480.00 was received on 15 December 2026, and we are grateful for your prompt payment.",
          "把数字关系讲清楚，客户财务才能迅速核对。先感谢已收到的定金，也是在表达善意，让提醒不显得像单方面指责。",
          [("The balance represents the remaining [70]% of the order value.", "这笔尾款是订单金额剩余的 70%。"), ("The [30]% deposit of USD [amount] was received on [date].", "30% 定金多少美元已于某日收到。")],
          "尾款与定金相加要等于订单总额：USD 6,480.00 + USD 15,120.00 = USD 21,600.00。"),
        S("明确请求", "用语", "把球轻轻推回：请确认付款日，或提供水单",
          "Could you please confirm the expected payment date by 14 January 2027? If the transfer has already been arranged, please send us the bank slip so that our finance team can match the payment.",
          "提醒的目的不是发泄，而是得到可执行的回复。这里给客户两个低摩擦选项：还没付就告知预计付款日；已经付了就发水单，方便财务对账。并给出回复截止日期。",
          [("Could you please confirm the expected payment date by [date]?", "能否请在某个日期前确认预计付款日期？"), ("If the transfer has already been arranged, please send us the bank slip.", "如已安排转账，请发送银行水单。"), ("so that our finance team can match the payment.", "以便财务团队核对到账。")],
          "expected payment date 比 When will you pay? 更柔和、更专业；给客户的回复期限要合理。"),
        S("后续与安全", "细节", "说明收款后的安排，并加上账户安全提醒",
          "Once the balance is received, we will proceed with shipment booking without delay. For security, please use only the bank details shown on the attached commercial invoice, and contact us by phone before making any payment if you receive a request to change them.",
          "告诉客户收到尾款后会立即订舱发货，让付款与业务进展关联。随后加一段安全提醒：只认发票上的账户，任何变更必须电话核实。这既保护客户，也保护公司。",
          [("Once the balance is received, we will proceed with [next step] without delay.", "收到尾款后，我们将立即推进……"), ("For security, please use only the bank details shown on the attached commercial invoice.", "为安全起见，请仅使用附随商业发票上显示的银行信息。"), ("Please contact us by phone to verify any change of bank details.", "银行信息如有变更，请先电话核实。")],
          "真实业务中不要通过普通邮件随意发送完整账户变更；此句是提醒客户防诈骗的重要专业细节。"),
        S("结尾", "用语", "结尾：感谢配合，保持合作氛围",
          "Thank you for your attention and cooperation. We appreciate your prompt reply.",
          "结尾简短致谢，表达希望及时回复，不威胁、不情绪化。如果这已经是第二或第三次催款，可以把结尾改得更明确，并抄送双方负责人或安排电话沟通。",
          [("Thank you for your attention and cooperation.", "感谢您的关注与配合。"), ("We appreciate your prompt reply.", "感谢您及时回复。")],
          "第一封提醒保持友好但坚定；若逾期更久或多次无回应，应升级为电话确认并请上级介入。"),
        S("签名", "结构", "签名：正式、可追溯",
          "Best regards,\n[Your Name]\nExport Sales Assistant | [Your Company]",
          "用 Best regards, 保持正式。签名写清姓名、职位、公司；如果是代表财务发送，也可以写 Accounts Receivable Team。",
          [("Best regards,", "此致敬礼"), ("[Your Name] | Export Sales Assistant | [Your Company]", "姓名 | 外贸销售助理 | 公司")],
          "催款邮件要保留在订单往来邮件链中，方便日后查询；发送前再次核对应收金额与到期日。"),
    ],
    "fill_blanks": [
        {"answer": "remind you", "accepts": ["gently remind you"], "hint": "提醒您（两个词）"},
        {"answer": "USD 15,120.00", "accepts": ["usd 15,120", "usd 15120", "$15,120", "$15,120.00"], "hint": "尚未收到的尾款金额：15,120 美元"},
        {"answer": "8 January 2027", "accepts": ["8 jan 2027", "january 8, 2027", "january 8 2027"], "hint": "尾款约定到期日：2027 年 1 月 8 日"},
        {"answer": "70%", "accepts": ["70 percent", "70 %"], "hint": "尾款占订单金额的比例"},
        {"answer": "USD 6,480.00", "accepts": ["usd 6,480", "usd 6480", "$6,480", "$6,480.00"], "hint": "已经收到的 30% 定金金额"},
        {"answer": "expected payment date", "accepts": ["your expected payment date"], "hint": "预计付款日期（三个词）"},
        {"answer": "bank details", "accepts": ["bank account details", "banking details"], "hint": "银行账户信息（安全提醒中要使用发票上的……）"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题含付款提醒、订单号或余额信息", "any_of": [r"(?=[\s\S]*PB-2027-042)(?=[\s\S]*\b(?:payment reminder|reminder|overdue payment|outstanding balance)\b)[\s\S]+"], "tip": "主题可写 Payment Reminder – Balance of USD 15,120 for Order PB-2027-042。"},
        {"id": "amount", "label": "明确未收尾款为 USD 15,120.00", "any_of": [r"(?:USD\s*|\$)\s*15[,.]?120(?:\.00)?\b"], "tip": "写出正确的未收尾款金额：USD 15,120.00。"},
        {"id": "due_date", "label": "说明尾款于 2027 年 1 月 8 日到期", "any_of": [r"(?=[\s\S]*(?:8\s+(?:January|Jan\.?)\s+2027|January\s+8,?\s+2027|2027-01-08))(?=[\s\S]*\b(?:due|overdue|outstanding|past due)\b)[\s\S]+"], "tip": "陈述事实：尾款于 8 January 2027 到期，目前仍未收到。"},
        {"id": "remind_tone", "label": "使用礼貌提醒而非指责性表达", "any_of": [r"\b(?:remind|reminder|gentle reminder|follow(?:ing)? up)\b"], "tip": "用 I am writing to remind you that... 或 gentle reminder，比 You must pay 更得体。"},
        {"id": "composition", "label": "说明款项构成：尾款占 70%，定金 USD 6,480 已收到", "all_of": [r"\b70\s*%", r"(?:USD\s*|\$)\s*6[,.]?480(?:\.00)?\b"], "tip": "说明尾款是剩余 70%，并提及已收到的 30% 定金 USD 6,480.00。"},
        {"id": "ask_date", "label": "请客户确认预计付款日期", "any_of": [r"\bconfirm\b[\s\S]{0,65}\b(?:expected )?payment date\b", r"\b(?:expected|estimated|planned) payment date\b", r"\bwhen (?:can|will) you (?:pay|make the payment|arrange the payment)\b"], "tip": "明确请求：Could you please confirm the expected payment date?"},
        {"id": "deadline", "label": "给出回复截止日期 2027 年 1 月 14 日", "any_of": [r"\b14\s+(?:January|Jan\.?)\s+2027\b", r"\bJanuary\s+14,?\s+2027\b", r"\b2027-01-14\b"], "tip": "给客户一个清晰的回复期限：by 14 January 2027。"},
        {"id": "bank_slip", "label": "如已付款，请客户发送银行水单", "all_of": [r"\b(?:already|have|has|been)\b[\s\S]{0,45}\b(?:paid|arranged|transferred|remitted)\b|\bif (?:you have )?(?:paid|transferred|remitted)\b", r"(?:bank slip|bank receipt|payment receipt|transfer receipt|remittance slip|proof of payment)"], "tip": "给已付款客户一个方便的选择：send us the bank slip so our finance team can match the payment。"},
        {"id": "after_payment", "label": "说明收到尾款后会立即安排订舱/发货", "any_of": [r"\b(?:once|when|after)\b[\s\S]{0,70}\b(?:balance|payment|funds?|remittance)\b[\s\S]{0,120}\b(?:book(?:ing)?|shipment|shipping|dispatch|ship the goods)\b"], "tip": "告诉客户 Once the balance is received, we will proceed with shipment booking without delay。"},
        {"id": "security", "label": "安全提醒：仅使用发票上的银行信息，变更须电话核实", "all_of": [r"(?:bank details|bank(?:ing)? information|bank account|account details)", r"(?:phone|call|telephone)", r"(?:change|different|update|modify|alter)"], "tip": "加上防诈骗提醒：only the bank details shown on the invoice；任何变更请先电话确认。"},
    ],
})

# ===========================================================================
# 5. Delay apology + revised schedule
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "delay_apology",
    "title": "因生产延误向客户道歉并重排交期",
    "title_en": "Apologize for a delay and propose a revised schedule",
    "level": "进阶",
    "level_key": "grow",
    "icon": "clock",
    "tag": "交期异常 · 道歉与方案",
    "minutes": 15,
    "min_words": 120,
    "max_words": 210,
    "summary": "最终检验发现礼盒内衬色差不达标：承认影响、说清原因、给出新日期与补救行动。",
    "tone": "诚恳、负责、以解决方案为中心；承认对客户的影响，不推卸、不过度道歉，给出明确日期与后续更新承诺。",
    "customer": {"company": "Kumo Lifestyle Co., Ltd.", "contact": "Haruto Sato", "country": "日本", "salutation": "Mr. Sato"},
    "context": "日本客户 Haruto Sato 的桧木香薰扩香礼盒订单原定 2027 年 2 月 5 日交货。最终检验时发现一批礼盒内衬颜色与确认样不一致，工厂决定整批更换内衬。你需要写一封延期道歉邮件，如实说明原因、给出新交期和补救承诺。",
    "brief": [
        {"label": "客户", "value": "Haruto Sato · Kumo Lifestyle Co., Ltd.（日本）"},
        {"label": "订单号", "value": "KL-2027-045"},
        {"label": "产品 / 数量", "value": "Hinoki Wood Aroma Diffuser Gift Sets · 1,000 sets"},
        {"label": "原定交货日", "value": "2027 年 2 月 5 日"},
        {"label": "新交货日", "value": "2027 年 2 月 15 日，CIF Yokohama"},
        {"label": "延误原因", "value": "最终检验发现礼盒内衬颜色与确认样不一致；为确保品质决定整批更换，而不是发出不达标产品"},
        {"label": "当前行动", "value": "新内衬正在生产，预计 2027 年 1 月 28 日就绪"},
        {"label": "下次更新", "value": "2027 年 1 月 30 日发送进度报告与检验照片"},
        {"label": "持续承诺", "value": "每两天更新一次直到货物就绪；2027 年 1 月 22 日电话讨论分批出货等缓解方案"},
    ],
    "objective": "写一封延期道歉邮件：承认延误及对客户的影响并真诚道歉，说明真实原因与确保品质的决定，给出原交期与新交期、行动计划和后续更新安排，并感谢客户理解。",
    "steps": [
        S("主题", "结构", "主题：直接写「更新后的交期」与订单号",
          "Subject: Updated Delivery Schedule – Order KL-2027-045",
          "延误通知的主题要诚实、清楚，但不用惊悚词。Updated Delivery Schedule 表示交期有更新，加上订单号，客户能马上定位。",
          [("Updated Delivery Schedule – Order [Order No.]", "更新后的交货安排——某订单"), ("Important Update on Your Order [Order No.]", "关于某订单的重要更新")],
          "不要把延误藏在普通进度邮件里。越早、越透明地告知，客户越有时间调整计划。"),
        S("称呼", "结构", "称呼：保持尊重与稳定",
          "Dear Mr. Sato,",
          "日本客户 Haruto Sato，这里按 Mr. Sato 称呼。即使发生问题，也要保持原有礼貌；正式称呼有助于让道歉显得郑重。",
          [("Dear Mr. Sato,", "尊敬的 Sato 先生"), ("Dear [Customer Name],", "在不确定头衔时使用完整姓名（需确认拼写）")],
          "发送前核对客户姓名、公司名与订单号，避免在道歉邮件里出现新的低级错误。"),
        S("开场道歉", "用语", "开场：先承认延误、影响并真诚道歉",
          "I am writing to update you on the delivery schedule of Order KL-2027-045. Unfortunately, the delivery will be delayed, and I sincerely apologize for the inconvenience this may cause.",
          "坏消息要尽早说。第一段不要先讲天气或寒暄；直接说明交期延误，承认可能给客户带来不便并道歉。sincerely apologize for the inconvenience this may cause 是专业且不过度的表达。",
          [("I am writing to update you on the delivery schedule of [Order No.]", "我写信向您更新某订单的交期安排。"), ("Unfortunately, the delivery will be delayed.", "很遗憾，交货将会延误。"), ("I sincerely apologize for the inconvenience this may cause.", "对由此可能带来的不便，我深表歉意。")],
          "不要只写 Sorry for the delay 就结束。道歉要真诚，但更重要的是接下来的事实与行动。"),
        S("原因与决定", "细节", "说明真实原因：不达标，所以选择品质优先",
          "During the final inspection, we found that the color of the gift box inserts did not match the approved sample. To ensure the quality you expect, we have decided to replace the entire batch rather than ship goods that do not meet the standard.",
          "解释原因要具体但简洁：在哪个环节发现什么、与什么不一致、你们决定怎么处理。这里强调是为了保证客户期待的品质，而不是找借口。rather than 表示“而不是”。",
          [("During [stage], we found that [issue].", "在某环节，我们发现……"), ("To ensure the quality you expect, we have decided to [action].", "为确保您期待的品质，我们决定……"), ("rather than ship goods that do not meet the standard", "而不是发出不符合标准的产品")],
          "只写已经核实的原因；不要甩锅工厂或供应商。客户关心的是问题、影响和你如何负责解决。"),
        S("新时间表", "细节", "用项目符号给出新交期、当前行动与下次更新",
          "- Original delivery date: February 5, 2027\n- Revised delivery date: February 15, 2027\n- Current action: Replacement inserts are in production and are expected to be ready by 28 January 2027.\n- Next update: We will send you a progress report and inspection photos on 30 January 2027.",
          "光说 sorry 不够，要给客户可以重新规划的时间表：原日期、新日期、目前采取的行动、下次何时主动更新。原日期与新日期放在一起，方便客户直接评估影响。",
          [("Original delivery date: [date]", "原定交货日"), ("Revised delivery date: [date]", "修订后的交货日"), ("We will send you a progress report and inspection photos on [date].", "我们将在某日发送进度报告和检验照片。")],
          "新日期必须是经生产、品质、物流确认后可以承诺的日期；不要为了安抚客户随口写一个做不到的日子。"),
        S("承诺与缓解方案", "用语", "用行动重建信任：主动更新、电话沟通、探讨分批出货",
          "We understand the importance of this delivery to your business. We are monitoring the replacement work daily and will keep you updated every two days until the goods are ready. I will also call you on 22 January 2027 to discuss whether a partial shipment would help your schedule.",
          "承认交期对客户业务的重要性，然后给出高频主动更新与电话沟通。partial shipment 是分批出货，给客户一个缓解方案；但不要擅自承诺折扣或赔偿，除非公司已批准。",
          [("We understand the importance of this delivery to your business.", "我们理解此次交付对您业务的重要性。"), ("We will keep you updated every two days until [event].", "在……之前，我们将每两天向您更新一次。"), ("I will call you on [date] to discuss whether a partial shipment would help.", "我将在某日致电，讨论分批出货是否对您有帮助。")],
          "主动更新频率要真实可执行。对外承诺的日期和方案，先和内部确认，并保留邮件/会议记录。"),
        S("结尾", "用语", "结尾：再次致歉并感谢理解，不堆砌空洞套话",
          "We apologize again for the inconvenience and appreciate your patience and understanding.",
          "结尾可以再次简短致歉，并感谢客户的耐心与理解。不要再长篇重复原因，也不要使用 It is not our fault 等推责措辞。",
          [("We sincerely apologize again for the inconvenience.", "对造成的不便，我们再次真诚致歉。"), ("We appreciate your patience and understanding.", "感谢您的耐心与理解。")],
          "如果客户已表达不满，建议先电话或视频说明，再用邮件确认时间表；不要在客户情绪激烈时只发模板邮件。"),
        S("签名", "结构", "签名：写清职位，便于客户找到负责人",
          "Best regards,\n[Your Name]\nMerchandiser | [Your Company]",
          "以 Best regards, 收尾并签上姓名、职位、公司。若由主管共同跟进，可抄送主管，但正文仍要用你的口吻负责到底。",
          [("Best regards,", "此致敬礼"), ("Merchandiser | [Your Company]", "跟单员 | 公司")],
          "发送前逐项核对原交期、新交期、行动日期和承诺的更新频率，任何不一致都会进一步损害信任。"),
    ],
    "fill_blanks": [
        {"answer": "Updated Delivery Schedule", "accepts": ["revised delivery schedule", "delivery schedule update", "updated shipment schedule"], "hint": "邮件主题：更新后的交期安排（三个词）"},
        {"answer": "sincerely apologize", "accepts": ["sincerely apologise", "deeply apologize", "deeply apologise"], "hint": "真诚道歉（两个词）"},
        {"answer": "final inspection", "accepts": ["final quality inspection"], "hint": "最终检验（两个词）"},
        {"answer": "approved sample", "accepts": ["approved standard sample", "confirmed sample"], "hint": "已确认样（两个词）"},
        {"answer": "February 5, 2027", "accepts": ["february 5 2027", "feb 5, 2027", "5 february 2027", "5 feb 2027", "2027-02-05"], "hint": "原定交货日：2027 年 2 月 5 日"},
        {"answer": "February 15, 2027", "accepts": ["february 15 2027", "feb 15, 2027", "15 february 2027", "15 feb 2027", "2027-02-15"], "hint": "修订后的交货日：2027 年 2 月 15 日"},
        {"answer": "every two days", "accepts": ["every 2 days", "every second day"], "hint": "每两天更新一次（三个词）"},
        {"answer": "patience and understanding", "accepts": ["understanding and patience"], "hint": "感谢客户的耐心与理解（三个词）"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题说明更新后的交期并含订单号", "any_of": [r"(?=[\s\S]*KL-2027-045)(?=[\s\S]*\b(?:updated|revised|new|changed)\b[\s\S]{0,25}\b(?:delivery|shipment|schedule|date)\b)[\s\S]+"], "tip": "主题可写 Updated Delivery Schedule – Order KL-2027-045。"},
        {"id": "apology", "label": "承认延误/不便并真诚道歉", "all_of": [r"\b(?:apologize|apologise|sorry)\b", r"\b(?:inconvenience|impact|trouble|concern|inconvenienced)\b"], "tip": "明确说 I sincerely apologize for the inconvenience this may cause，而不是只陈述延期。"},
        {"id": "reason", "label": "说明原因：礼盒内衬颜色与确认样不一致", "all_of": [r"(?:insert|gift box|packaging|lining)", r"(?:color|colour|shade)", r"(?:match|mismatch|standard|sample|different)"], "tip": "具体说明 final inspection 发现 gift box inserts 的颜色与 approved sample 不一致。"},
        {"id": "quality_decision", "label": "体现品质优先：决定更换/重做而不是发不合格品", "any_of": [r"\b(?:replac(?:e|ing|ement)|remak(?:e|ing)|redo|reproduc(?:e|ing))\b[\s\S]{0,55}\b(?:batch|insert|goods|products?|it)\b", r"\b(?:replac(?:e|ing)|remak(?:e|ing)|redo)\b[\s\S]{0,35}\b(?:entire batch|whole batch)\b", r"\brather than\b[\s\S]{0,60}\b(?:ship|send|deliver)\b"], "tip": "说明为了品质决定 replace the entire batch，而不是发出不符合标准的货物。"},
        {"id": "original_date", "label": "写明原定交货日 2027 年 2 月 5 日", "any_of": [r"\b5\s+(?:February|Feb\.?)\s+2027\b", r"\bFebruary\s+5,?\s+2027\b", r"\b2027-02-05\b"], "tip": "列出 Original delivery date: 5 February 2027。"},
        {"id": "revised_date", "label": "写明新交货日 2027 年 2 月 15 日", "any_of": [r"\b15\s+(?:February|Feb\.?)\s+2027\b", r"\bFebruary\s+15,?\s+2027\b", r"\b2027-02-15\b"], "tip": "列出 Revised delivery date: 15 February 2027。"},
        {"id": "action_plan", "label": "给出具体行动/更新节点（1 月 28 日或 1 月 30 日）", "any_of": [r"\b28\s+(?:January|Jan\.?)\s+2027\b", r"\bJanuary\s+28,?\s+2027\b", r"\b2027-01-28\b", r"\b30\s+(?:January|Jan\.?)\s+2027\b", r"\bJanuary\s+30,?\s+2027\b", r"\b2027-01-30\b"], "tip": "写清：新内衬预计 28 January 2027 就绪，并在 30 January 2027 发送进度报告和检验照片。"},
        {"id": "proactive", "label": "承诺主动跟进（每两天更新、电话沟通或讨论分批出货）", "any_of": [r"\bevery (?:two|2) days\b", r"\b(?:call|phone|contact) you on\b", r"\bpartial shipment\b", r"\b(?:daily|regular) updates?\b"], "tip": "用行动重建信任：keep you updated every two days，并主动提出电话讨论 partial shipment。"},
        {"id": "thanks", "label": "感谢客户的耐心与理解", "any_of": [r"\b(?:thank|appreciate)\b[\s\S]{0,60}\b(?:patience|understanding)\b"], "tip": "结尾写 Thank you for your patience and understanding，并再次简短致歉。"},
    ],
})

# ===========================================================================
# 6. Quality complaint response
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "quality_complaint",
    "title": "回应客户质量投诉并给出补救方案",
    "title_en": "Respond to a quality complaint with corrective actions",
    "level": "进阶",
    "level_key": "grow",
    "icon": "alertTriangle",
    "tag": "质量客诉 · 共情与闭环",
    "minutes": 15,
    "min_words": 120,
    "max_words": 210,
    "summary": "墨西哥客户投诉 60 只竹制托盘有划痕和毛边：先共情担责，再给原因、纠正措施与补发安排。",
    "tone": "先共情与负责，再讲事实和行动；不推卸、不辩解，不只说 sorry，要给出可执行的补救与预防措施。",
    "customer": {"company": "Casa Verde Importaciones", "contact": "Diego Ramírez", "country": "墨西哥", "salutation": "Mr. Ramírez"},
    "context": "墨西哥客户 Diego Ramírez 发来邮件和照片，反馈订单 CV-2027-051 的竹制厨房托盘中有 60 只表面有明显划痕、部分边缘粗糙。你需要代表供应商回复：认真对待投诉，说明原因与纠正措施，并给出补发方案和下一步。",
    "brief": [
        {"label": "客户", "value": "Diego Ramírez · Casa Verde Importaciones（墨西哥）"},
        {"label": "订单号", "value": "CV-2027-051"},
        {"label": "产品", "value": "Bamboo Kitchen Trays · 2,200 pieces"},
        {"label": "投诉问题", "value": "60 只托盘表面有明显划痕，部分边缘粗糙；客户已附照片"},
        {"label": "根本原因", "value": "一批抛光垫比预期更早磨损，未及时更换，导致表面处理不均"},
        {"label": "纠正措施", "value": "已更换抛光垫；对剩余生产增加 100% 表面检验，防止再次发生"},
        {"label": "补发方案", "value": "免费生产并补发 60 只替换托盘，由我方承担国际快递费，2027 年 1 月 20 日前发出"},
        {"label": "缺陷品处理", "value": "客户无需退回这 60 只不良品，可在当地妥善处理"},
        {"label": "下一步", "value": "请客户在 2027 年 1 月 15 日前确认替换品的收货地址；发出后发送运单号"},
    ],
    "objective": "写一封客诉回复邮件：感谢客户反馈，就 60 只托盘的质量问题真诚道歉并承担责任，说明根本原因、已采取的纠正与预防措施，给出免费补发方案、发出日期和确认地址的截止日，并承诺提供物流单号。",
    "steps": [
        S("主题", "结构", "主题：直接回应质量投诉、订单号与解决方案",
          "Subject: Re: Quality Issue – Bamboo Kitchen Trays, Order CV-2027-051 | Replacement and Corrective Actions",
          "回复客诉时保留 Re: 与原邮件线程。主题里点明质量问题和订单号，并给出解决方向（补发与纠正措施），让客户知道这封邮件不是敷衍。",
          [("Re: Quality Issue – [Product], Order [Order No.] | Replacement and Corrective Actions", "回复：某产品质量问题——补发与纠正措施")],
          "不要在主题中写 Sorry 反复道歉；把重点放在问题识别与解决。客户已发邮件，所以保留 Re:。"),
        S("称呼", "结构", "称呼：郑重回应，保持尊重",
          "Dear Mr. Ramírez,",
          "客户是 Diego Ramírez，正式回复使用 Dear Mr. Ramírez,。西语姓氏中的重音符号要保留；如果邮件系统输入不便，至少确保姓名拼写正确。",
          [("Dear Mr. Ramírez,", "尊敬的 Ramírez 先生"), ("Dear Mr. [Last Name],", "尊称 + 姓氏（正式回复客诉）")],
          "客诉邮件最忌称呼或公司名写错，发送前对照客户签名逐字核对。"),
        S("共情与担责", "用语", "开场：感谢反馈 + 复述问题 + 真诚道歉 + 承担责任",
          "Thank you for bringing the quality issue with the bamboo kitchen trays in Order CV-2027-051 to our attention. I have reviewed the photos you shared, and I sincerely apologize that 60 trays have visible scratches and rough edges. We take full responsibility for this problem.",
          "先感谢客户反馈并表明你已认真看照片，再准确复述问题与数量，最后道歉并承担责任。不要一上来解释原因或质疑客户，那会让对方觉得你在推脱。",
          [("Thank you for bringing the quality issue with [product] to our attention.", "感谢您提醒我们某产品的质量问题。"), ("I have reviewed the photos you shared.", "我已查看您分享的照片。"), ("I sincerely apologize that [issue].", "对……我真诚道歉。"), ("We take full responsibility for this problem.", "我们对这一问题承担全部责任。")],
          "apologize that + 从句 / apologize for + 名词均可；承担责任比空泛的 We are sorry 更有分量。"),
        S("根本原因", "细节", "说明原因：抛光垫提前磨损，没有及时更换",
          "Our quality team traced the issue to a batch of polishing pads that wore out earlier than expected and were not replaced in time.",
          "原因要基于品质团队调查，具体而不甩锅。wore out 是 wear out 的过去式，表示“磨损、用坏”。trace...to... 表示“把……追溯到……”。不要只写产品质量有问题，要说清是哪个环节导致。",
          [("Our quality team traced the issue to [cause].", "我们的品质团队将问题追溯到……"), ("[Items] wore out earlier than expected.", "……比预期更早磨损。"), ("They were not replaced in time.", "它们没有被及时更换。")],
          "客诉原因必须经内部品质/生产确认，不要为了安抚客户随意猜测；如果调查尚未完成，要诚实说明并在承诺日期补充。"),
        S("纠正与预防", "细节", "让客户看到不会再犯：已换抛光垫 + 100% 表面检验",
          "We have replaced the polishing pads and added a 100% surface inspection for the remaining production to prevent this from happening again.",
          "道歉之后要展示已经采取的行动：更换了磨损件、增加检验、防止再发生。用现在完成时 have replaced / have added 表达已经完成并生效的纠正措施。",
          [("We have replaced [item] and added [100]% [type] inspection.", "我们已更换……并增加了 100% 的……检验。"), ("to prevent this from happening again.", "以防止此类问题再次发生。")],
          "100% inspection 要真实执行；预防措施是为了避免再次发生，不只是挑出已经出现的坏品。"),
        S("补救方案", "细节", "给出清晰、可执行的补发安排",
          "- Replacement: We will produce 60 replacement trays at no charge and ship them to you by express at our cost by 20 January 2027.\n- Affected pieces: You do not need to return the 60 defective trays; please dispose of them locally.\n- Next step: Could you please confirm your delivery address for the replacements by 15 January 2027?",
          "补救方案越具体，客户越安心：补什么、补多少、谁承担费用、怎么寄、什么时候寄、有缺陷的货怎么处理、客户现在需要做什么。at no charge 与 at our cost 分别说明免费提供和承担运费。",
          [("We will produce [qty] replacement [items] at no charge.", "我们将免费生产……只替换产品。"), ("We will ship them to you by express at our cost by [date].", "我们将在某日前由我方承担费用以国际快递发出。"), ("You do not need to return the defective [items].", "您无需退回有缺陷的……"), ("Could you please confirm your delivery address by [date]?", "能否请在某个日期前确认收货地址？")],
          "任何赔偿、折扣或免运费方案都必须先获得公司授权再写入邮件。与客户确认的金额和条件要留存记录。"),
        S("承诺与结尾", "用语", "结尾：表达珍惜合作，承诺运单号并保持开放沟通",
          "We value your partnership and regret the inconvenience this has caused. I will send you the tracking number as soon as the replacements are dispatched. Please let me know if you need any further information.",
          "结尾再次表达重视合作，并给出下一个主动动作：补发后发送运单号。这样客户不需要再追问，也展示了闭环意识。",
          [("We value your partnership and regret the inconvenience this has caused.", "我们珍惜与您的合作，并对由此造成的不便感到抱歉。"), ("I will send you the tracking number as soon as [event].", "一……我就把运单号发给您。"), ("Please let me know if you need any further information.", "如需更多信息，请告诉我。")],
          "as soon as 引导时间状语从句，用一般现在时表将来；不要写 will send as soon as they will be dispatched。"),
        S("签名", "结构", "签名：写清客服/跟单角色与联系信息",
          "Best regards,\n[Your Name]\nCustomer Service Coordinator | [Your Company]",
          "客诉回复代表公司形象，签名要完整、专业。Customer Service Coordinator 或 Merchandiser 都可用于跟单/客服角色；若后续有负责人接手，应说明并做好交接。",
          [("Best regards,", "此致敬礼"), ("Customer Service Coordinator | [Your Company]", "客服协调员 | 公司")],
          "发送前把补发数量、发出日期、地址确认截止日和跟踪承诺逐项核对；承诺了就要在日历上设置提醒。"),
    ],
    "fill_blanks": [
        {"answer": "take full responsibility", "accepts": ["accept full responsibility", "take full responsibility for"], "hint": "承担全部责任（三个词）"},
        {"answer": "visible scratches", "accepts": ["obvious scratches", "visible scratches and rough edges"], "hint": "明显划痕（两个词）"},
        {"answer": "wore out", "accepts": ["worn out"], "hint": "磨损、用坏（wear out 的过去式，两个词）"},
        {"answer": "100% surface inspection", "accepts": ["100 percent surface inspection", "full surface inspection"], "hint": "100% 表面检验（三个词）"},
        {"answer": "at our cost", "accepts": ["at our expense", "at our own cost"], "hint": "由我方承担费用（三个词）"},
        {"answer": "20 January 2027", "accepts": ["20 jan 2027", "january 20, 2027", "january 20 2027"], "hint": "替换品发出的截止日期：2027 年 1 月 20 日"},
        {"answer": "delivery address", "accepts": ["shipping address", "delivery address for the replacements"], "hint": "需要客户确认的收货地址（两个词）"},
        {"answer": "tracking number", "accepts": ["tracking no", "tracking code"], "hint": "货物发出后会发给客户的物流跟踪单号（两个词）"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题回应质量问题并含订单号", "any_of": [r"(?=[\s\S]*CV-2027-051)(?=[\s\S]*\b(?:quality issue|quality problem|quality complaint|complaint|defect|scratches)\b)[\s\S]+"], "tip": "主题可写 Re: Quality Issue – Bamboo Kitchen Trays, Order CV-2027-051 | Replacement and Corrective Actions。"},
        {"id": "responsibility", "label": "真诚道歉并承担全部责任", "all_of": [r"\b(?:apologize|apologise|sorry)\b", r"\b(?:take|accept|assume) (?:full |the )?responsibility\b|\bour (?:own )?fault\b|\bwe are responsible\b"], "tip": "不仅要说 sorry，还要明确 We take full responsibility for this problem。"},
        {"id": "acknowledge", "label": "准确承认 60 只托盘有划痕或毛边", "all_of": [r"\b60\b", r"(?:scratch|rough edge|rough edges|burr|surface defect)"], "tip": "复述客户的具体问题：60 trays have visible scratches and rough edges。"},
        {"id": "root_cause", "label": "说明根本原因：抛光垫提前磨损且未及时更换", "all_of": [r"polish(?:ing)? pads?", r"(?:wore|worn|wearing|wear) out", r"(?:not replaced|replace[ds]? (?:it |them )?in time|not changed|overdue|too late)"], "tip": "说明 quality team 查明：a batch of polishing pads wore out earlier than expected and were not replaced in time。"},
        {"id": "corrective", "label": "纠正与预防：更换抛光垫并增加 100% 表面检验", "all_of": [r"(?:replac(?:ed|e|ing)|chang(?:ed|e|ing))[\s\S]{0,35}\b(?:polishing pads|pads)\b", r"\b100\s*%|\bfull\b|\b100 percent\b", r"(?:inspection|check)"], "tip": "说明已 replace the polishing pads，并 added a 100% surface inspection for the remaining production。"},
        {"id": "remedy", "label": "补救：免费替换 60 只，费用由我方承担", "all_of": [r"\b60\b", r"\breplace(?:ment)?s?\b|\breplace\b", r"(?:no charge|free of charge|at no cost|at our cost|free)\b"], "tip": "明确：We will produce 60 replacement trays at no charge and ship them at our cost。"},
        {"id": "express_date", "label": "说明国际快递补发，并在 2027 年 1 月 20 日前发出", "all_of": [r"\b(?:express|courier|air express)\b", r"(?:20\s+(?:January|Jan\.?)\s+2027|January\s+20,?\s+2027|2027-01-20|by 20\s+(?:January|Jan\.?))"], "tip": "写明 ship them by express at our cost by 20 January 2027。"},
        {"id": "address", "label": "请客户在 2027 年 1 月 15 日前确认收货地址", "all_of": [r"(?:delivery address|shipping address|address for the replacements)", r"(?:15\s+(?:January|Jan\.?)\s+2027|January\s+15,?\s+2027|2027-01-15)"], "tip": "明确下一步：Could you please confirm your delivery address by 15 January 2027?"},
        {"id": "tracking", "label": "承诺补发后发送运单号", "any_of": [r"\b(?:tracking number|tracking no\.?|tracking code)\b[\s\S]{0,80}\b(?:dispatched|shipped|sent|shipment|courier)\b", r"\b(?:dispatched|shipped|sent)\b[\s\S]{0,70}\b(?:tracking number|tracking no\.?|tracking code)\b"], "tip": "结尾承诺：I will send you the tracking number as soon as the replacements are dispatched。"},
    ],
})

# ===========================================================================
# 7. Post-exhibition follow-up
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "exhibition_followup",
    "title": "展会后 24 小时跟进潜在客户",
    "title_en": "Follow up with a trade fair lead",
    "level": "入门",
    "level_key": "starter",
    "icon": "users",
    "tag": "展会跟进 · 开发信",
    "minutes": 12,
    "min_words": 95,
    "max_words": 175,
    "summary": "给广交会认识的墨西哥客户写跟进邮件：提到具体见面细节，回应需求，并给一个容易答应的下一步。",
    "tone": "友好、简短、以对方需求为中心；提到具体见面细节，给低门槛下一步，不要一上来群发产品目录。",
    "customer": {"company": "Casa Verde Importaciones", "contact": "Diego Ramírez", "country": "墨西哥", "salutation": "Mr. Ramírez"},
    "context": "你在 2026 年 10 月 19 日的广交会上认识了一位墨西哥潜在客户 Diego Ramírez。他对竹制厨房托盘和砧板感兴趣，想先小批量试单，并特别关注 FSC 认证。请在展会次日写一封跟进邮件，延续对话并推动下一步。",
    "brief": [
        {"label": "客户", "value": "Diego Ramírez · Casa Verde Importaciones（墨西哥）"},
        {"label": "见面场景", "value": "2026 年 10 月 19 日，广交会（Canton Fair），我方展位"},
        {"label": "客户兴趣", "value": "竹制厨房托盘与砧板；关注 FSC 认证；计划在墨西哥市场小批量试单"},
        {"label": "可支持条件", "value": "每款试单 MOQ 500 件；订单确认后交期约 30 天"},
        {"label": "随附资料", "value": "产品目录、FSC 证书、意向价格表"},
        {"label": "提议通话", "value": "2026 年 10 月 27 日上午 10:00（墨西哥城时间），15 分钟"},
        {"label": "低门槛替代方案", "value": "客户直接回复感兴趣的产品与数量，我方准备 CIF Manzanillo 报价"},
    ],
    "objective": "感谢客户在广交会到访展位，提到具体见面日期与对方需求，说明可支持的小批量试单条件，提及随附资料，并给出明确、低门槛的下一步（通话或回复选品以获取 CIF 报价）。",
    "steps": [
        S("主题", "结构", "主题：让对方想起「我们见过」以及沟通主题",
          "Subject: Great Meeting You at the Canton Fair – Bamboo Kitchenware Follow-up",
          "展会后邮件很多，主题要帮客户迅速回忆起你：见面的展会 + 产品主题 + Follow-up。不要写 Nice to meet you 却没有展会或产品名。",
          [("Great Meeting You at [Event] – [Product] Follow-up", "很高兴在某展会见到您——某产品跟进"), ("Following Up on Our Conversation at [Event]", "跟进我们在某展会的交流")],
          "24–48 小时内跟进效果最好；主题保持具体，不要连续加 Re: Re: Re:。"),
        S("称呼", "结构", "称呼：叫出对方的名字",
          "Dear Mr. Ramírez,",
          "展会上通常交换过名片。这里称呼 Mr. Ramírez，比 Dear Sir 或 Dear friend 更有针对性。如果客户在展位上说可以叫你 Diego，也可写 Hi Diego,。",
          [("Dear Mr. Ramírez,", "尊敬的 Ramírez 先生"), ("Hi Diego,", "嗨 Diego（对方允许直呼其名时）")],
          "核对名片上的姓名拼写和重音符号；群发时最忌把别人的名字复制错。"),
        S("开场", "用语", "开场：具体回忆见面场景，感谢到访",
          "It was a pleasure meeting you at the Canton Fair on 19 October 2026. Thank you for visiting our booth and sharing your interest in our bamboo kitchenware.",
          "不要用通用的 Hope you are fine 开场。提到具体展会、日期和对方感兴趣的产品，证明你不是群发模板，也帮客户从成百上千张名片里想起你。",
          [("It was a pleasure meeting you at [Event] on [date].", "很高兴在某日某展会见到您。"), ("Thank you for visiting our booth and your interest in [product category].", "感谢您到访我们的展位并关注某类产品。")],
          "只写真实发生的交流；没聊过价格或没收到过名片时，不要编造细节。"),
        S("复述需求", "细节", "表明你听懂了：FSC 认证 + 小批量试单 + 墨西哥市场",
          "As discussed, you are looking for FSC-certified bamboo kitchen trays and cutting boards for a small trial order in the Mexican market. We can support a trial MOQ of 500 pieces per item, with a lead time of about 30 days after order confirmation.",
          "展会后跟进的核心不是说我们公司多好，而是复述对方的需求，并回应我们能如何支持。As discussed 自然承接现场聊天；trial MOQ 500 pieces per item 和约 30 天交期给客户具体预期。",
          [("As discussed, you are looking for [need].", "正如我们讨论的，您正在寻找……"), ("We can support a trial MOQ of [qty] per item.", "我们可以支持每款……件的试单起订量。"), ("with a lead time of about [x] days after order confirmation.", "订单确认后交期约……天。")],
          "MOQ、交期这类承诺必须与业务/工厂确认；不确定就写我们会在报价中确认，不要现场或邮件里随口答应。"),
        S("资料与附件", "用语", "告诉客户附件里有什么，以及为什么对他有用",
          "For your reference, I have attached our catalogue, FSC certificate and indicative price list for the items you selected.",
          "附上资料不能只写 Please find attached。说明每个附件是什么、对客户有什么用：产品目录帮助选品，FSC 证书回应认证关注，意向价格表帮助预算。indicative price list 表示参考价目表。",
          [("For your reference, I have attached [documents].", "供您参考，我附上了……"), ("I have attached our catalogue, certificate and indicative price list.", "我附上了目录、证书和参考价目表。")],
          "发送前确认附件真的上传、文件名专业、没有把其他客户的价格表发错。"),
        S("行动请求", "用语", "下一步：给客户一个容易答应的选项",
          "Would you be available for a 15-minute call on 27 October 2026 at 10:00 a.m. Mexico City time? Alternatively, simply reply with the items and quantities you are considering, and I will prepare a CIF Manzanillo quotation for you.",
          "展会客户很忙，下一步门槛要低。约一个明确时长、日期、时间和时区的短会；同时提供替代方案：只需回复产品和数量，你就准备 CIF Manzanillo 报价。Alternatively 引出第二个更容易的选择。",
          [("Would you be available for a [15]-minute call on [date] at [time] [time zone]?", "您某日某时（某时区）方便进行 15 分钟通话吗？"), ("Alternatively, simply reply with [information], and I will prepare [quotation] for you.", "或者，只需回复……，我将为您准备……报价。")],
          "跨国约会议一定要写时区，例如 Mexico City time；不要只写上午 10 点。给客户选择比逼客户马上决定更有效。"),
        S("结尾", "用语", "收尾：感谢时间，期待继续交流",
          "Thank you again for your time. I look forward to speaking with you soon.",
          "简短感谢客户在展位停留的时间，并表达期待继续交流。不要写 I hope you can give me a big order；销售感太强、给客户压力。",
          [("Thank you again for your time.", "再次感谢您的时间。"), ("I look forward to speaking with you soon.", "期待很快与您交流。")],
          "跟进邮件不是一次性任务。若客户几天未回，可在原线程上礼貌跟进一次，并提供一个新价值点或更简单的问题。"),
        S("签名", "结构", "签名：让客户记起你是谁、如何联系",
          "Best regards,\n[Your Name]\nExport Sales Intern | [Your Company]\nWhatsApp: +86 [phone] | Email: [email]",
          "展会客户名片很多，签名可附 WhatsApp 或邮箱，方便对方选择熟悉的方式联系。实习生可写 Export Sales Intern，真实且不卑不亢。",
          [("Best regards,", "此致敬礼"), ("WhatsApp: +86 [phone] | Email: [email]", "联系方式（按实际填写）")],
          "不要使用不专业的邮箱名；联系方式和公司域名要正确。"),
    ],
    "fill_blanks": [
        {"answer": "It was a pleasure meeting you", "accepts": ["it was great meeting you", "it was a pleasure to meet you", "it was nice meeting you"], "hint": "很高兴见到您（礼貌开场，6 个词）"},
        {"answer": "cutting boards", "accepts": ["chopping boards"], "hint": "客户感兴趣的产品之一：砧板（两个词）"},
        {"answer": "500 pieces per item", "accepts": ["500 pcs per item", "500 pieces for each item", "500 units per item"], "hint": "每款试单起订量：500 件"},
        {"answer": "FSC-certified", "accepts": ["fsc certified"], "hint": "客户特别关注的森林认证（带连字符）"},
        {"answer": "catalogue", "accepts": ["catalog"], "hint": "随附的产品目录（英式拼写）"},
        {"answer": "15-minute call", "accepts": ["15 minute call", "15-minute phone call", "fifteen-minute call"], "hint": "提议的 15 分钟通话"},
        {"answer": "CIF Manzanillo", "accepts": ["cif manzanillo"], "hint": "替代方案中可为客户准备的报价：CIF 某目的港"},
        {"answer": "Mexico City time", "accepts": ["mexico city local time", "cst mexico city"], "hint": "约通话时要写清的时区：墨西哥城时间"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题让客户想起展会见面并点明跟进", "any_of": [r"(?=[\s\S]*\b(?:canton fair|fair|exhibition|expo|show|booth)\b)(?=[\s\S]*\b(?:great meeting|nice meeting|good meeting|pleasure meeting|follow[- ]?up|following up|great to meet|nice to meet)\b)[\s\S]+"], "tip": "主题可写 Great Meeting You at the Canton Fair – Bamboo Kitchenware Follow-up。"},
        {"id": "meeting", "label": "提到广交会与具体见面日期 2026 年 10 月 19 日", "all_of": [r"\bCanton Fair\b", r"(?:19\s+October\s+2026|October\s+19,?\s+2026|2026-10-19|Oct\.?\s+19,?\s+2026)"], "tip": "开头提到具体场景：It was a pleasure meeting you at the Canton Fair on 19 October 2026。"},
        {"id": "thanks", "label": "感谢客户到访展位或分享兴趣", "any_of": [r"\b(?:thank|appreciate)\b[\s\S]{0,80}\b(?:visit|stopping by|time|interest|booth|sharing)\b"], "tip": "感谢客户到访展位并分享兴趣：Thank you for visiting our booth and sharing your interest..."},
        {"id": "needs", "label": "复述需求：FSC 认证的竹制托盘/砧板，小批量试单", "all_of": [r"\bFSC(?:[-\s]certified)?\b", r"(?:bamboo|trays?|boards?|kitchenware)", r"(?:trial|small)\b[\s\S]{0,25}\b(?:order|quantity|batch)\b|\bsmall[- ]batch\b|\btrial order\b"], "tip": "让客户知道你听懂了：FSC-certified bamboo kitchen trays and cutting boards for a small trial order。"},
        {"id": "offer", "label": "说明试单 MOQ 500 件/款、交期约 30 天", "all_of": [r"\b500\b", r"\b(?:about|around|approximately|approx\.?|some)?\s*30\s*(?:working\s+)?days\b"], "tip": "回应客户需求：trial MOQ of 500 pieces per item, lead time of about 30 days。"},
        {"id": "attachments", "label": "提及随附目录、FSC 证书或参考价格表", "any_of": [r"\b(?:attach(?:ed|ment)?|enclos(?:ed|ure)|hav(?:e|ing) attached|sending you)\b[\s\S]{0,100}\b(?:catalog(?:ue)?|price list|price list|FSC certificate|certificate|brochure)\b", r"\b(?:catalog(?:ue)?|FSC certificate|indicative price list)\b[\s\S]{0,40}\b(?:attached|enclosed)\b"], "tip": "说明附件与用途：I have attached our catalogue, FSC certificate and indicative price list。"},
        {"id": "next_step", "label": "给出低门槛下一步：约通话，或请客户回复选品以准备 CIF 报价", "all_of": [r"\bCIF\b", r"\b(?:call|phone|speak|talk|reply|respond|let me know|send us|share)\b"], "tip": "给客户容易回答的选项：约 15 分钟通话，或直接回复感兴趣的产品与数量以获取 CIF Manzanillo 报价。"},
        {"id": "closing", "label": "友好收尾并表达期待继续交流", "any_of": [r"\blook forward to (?:speaking|hearing|talking|working|meeting)\b", r"\b(?:hope to|would love to) (?:speak|hear|talk|work|meet)\b"], "tip": "结尾写 I look forward to speaking with you soon，保持友好但不施压。"},
    ],
})

# ===========================================================================
# 8. Shipment notice + documents
# ===========================================================================
RAW_SCENARIOS.append({
    "key": "shipping_update",
    "title": "发货后通知客户物流与单据",
    "title_en": "Send a shipment notice with shipping details and documents",
    "level": "入门",
    "level_key": "starter",
    "icon": "truck",
    "tag": "出货通知 · 物流与单据",
    "minutes": 10,
    "min_words": 100,
    "max_words": 175,
    "summary": "法国客户的海草收纳篮已开船：告知发货日、船名航次、装运港/卸货港、ETA、提单号与随附单据。",
    "tone": "清晰、及时、准确；把客户最关心的运输节点和单据一次说清，并主动承诺持续更新。",
    "customer": {"company": "Soleil Maison SARL", "contact": "Camille Laurent", "country": "法国", "salutation": "Ms. Laurent"},
    "context": "法国客户 Camille Laurent 的订单已经装船发运。你需要发一封发货通知邮件，告知发货日期、船名航次、装运港与卸货港、预计到港日和提单号，并说明随附哪些单据供清关，以及你会持续跟踪。",
    "brief": [
        {"label": "客户", "value": "Camille Laurent · Soleil Maison SARL（法国）"},
        {"label": "订单号", "value": "SM-2027-028"},
        {"label": "产品 / 数量", "value": "Handwoven Seagrass Baskets, Set of 3 · 2,400 sets"},
        {"label": "实际发货日", "value": "2027 年 1 月 15 日"},
        {"label": "船名 / 航次", "value": "MSC AURORA / 102E"},
        {"label": "装运港 / 卸货港", "value": "Ningbo, China / Le Havre, France"},
        {"label": "预计到港 ETA", "value": "2027 年 2 月 22 日"},
        {"label": "提单号", "value": "MSCU7824519301"},
        {"label": "随附单据", "value": "Commercial Invoice、Packing List、Bill of Lading 副本、Certificate of Origin、Marine Insurance Certificate"},
        {"label": "后续", "value": "继续跟踪船期并主动向客户更新进展；请客户核对单据，如有更正需求及时告知"},
    ],
    "objective": "写一封发货通知：说明订单于 2027 年 1 月 15 日已发货，清晰列出产品数量、船名航次、装卸港、ETA 与提单号，说明附带的清关单据，并请客户核对及承诺持续更新。",
    "steps": [
        S("主题", "结构", "主题：Shipment Notice + 订单号 + 提单号",
          "Subject: Shipment Notice – Order SM-2027-028 | B/L No. MSCU7824519301",
          "发货通知是客户安排清关和提货的重要依据。主题直接点明 Shipment Notice、订单号与提单号 B/L No.，信息可检索、可归档。",
          [("Shipment Notice – Order [Order No.] | B/L No. [Number]", "发货通知——某订单 | 提单号"), ("Shipping Advice – [Order No.]", "装运通知——某订单")],
          "发货后尽快发出，不要等客户来问 Where is my order。所有编号与日期必须和提单、发票一致。"),
        S("称呼", "结构", "称呼：保持专业与熟悉度",
          "Dear Ms. Laurent,",
          "Camille Laurent 是法国客户，这里使用 Dear Ms. Laurent,。如果此前一直用名字沟通，也可用 Dear Camille,；保持与之前邮件一致的称呼即可。",
          [("Dear Ms. Laurent,", "尊敬的 Laurent 女士"), ("Dear Camille,", "尊敬的 Camille（已有熟悉关系）")],
          "法语姓名 Camille 男女都可能是名字，但这里称呼依据姓氏 Laurent 与 Ms. 的尊称，不要凭名字猜性别。"),
        S("开头通知", "用语", "开头：用积极语气告知已发货和发货日",
          "We are pleased to inform you that Order SM-2027-028 was shipped on 15 January 2027.",
          "开门见山告诉客户好消息：订单已于某日发货。was shipped on + 过去日期 是被动语态，强调货物被发出；We are pleased to inform you that... 是正式商务通知的常用开头。",
          [("We are pleased to inform you that [Order No.] was shipped on [date].", "很高兴通知您，某订单已于某日发货。"), ("I am pleased to confirm that [shipment] has been arranged.", "很高兴确认已安排好……")],
          "发货日是实际开船/离港日期，不是订单日期或预计日期；不确定时先向货代核实。"),
        S("运输详情", "细节", "用项目符号列清产品、船名航次、港口、ETA 与提单号",
          "Here are the shipment details:\n- Product: Handwoven Seagrass Baskets, Set of 3 (2,400 sets)\n- Vessel / Voyage: MSC AURORA / 102E\n- Port of loading: Ningbo, China\n- Port of discharge: Le Havre, France\n- Estimated time of arrival (ETA): 22 February 2027\n- Bill of Lading No.: MSCU7824519301",
          "运输信息是最容易出错的细节。逐项列出：产品数量、船名/航次、起运港、卸货港、预计到港时间 ETA、提单号。Port of loading 是装运港，Port of discharge 是卸货港；ETA 是 Estimated Time of Arrival。",
          [("Vessel / Voyage: [Vessel Name] / [Voyage No.]", "船名 / 航次"), ("Port of loading: [Port, Country]", "装运港：某国某港"), ("Port of discharge: [Port, Country]", "卸货港：某国某港"), ("Estimated time of arrival (ETA): [date]", "预计到达时间"), ("Bill of Lading No.: [number]", "提单号")],
          "逐字符核对船名、航次、提单号和日期。ETA 是预计时间，可能变化，不要把它说成保证到港日。"),
        S("随附单据", "细节", "告诉客户附了哪些清关单据，以及用途",
          "For your customs clearance, I have attached the commercial invoice, packing list, copy of the bill of lading, certificate of origin and marine insurance certificate.",
          "CIF 或国际贸易中，客户清关需要一整套单据。不要只写 Please find attached documents，要逐项列出名称：商业发票、装箱单、提单副本、原产地证、海运保险单。for your customs clearance 说明用途，客户知道该转给谁。",
          [("For your customs clearance, I have attached [documents].", "为便于您清关，我附上了……"), ("commercial invoice, packing list, and bill of lading", "商业发票、装箱单和提单"), ("certificate of origin and marine insurance certificate", "原产地证与海运保险单")],
          "核对单据的抬头、品名、数量、金额和唛头是否一致；此句写 copy of the bill of lading，说明附的是副本，正本或电放安排另行确认。"),
        S("行动与确认", "用语", "请客户核对单据，并说明会持续跟踪船期",
          "Please check the documents and let us know if any corrections are needed. We will continue to track the shipment and keep you updated on its progress. Thank you for your cooperation.",
          "请客户检查单据并在需要更正时及时联系你；同时主动承诺会继续跟踪并更新进展。这样既推动客户行动，又让客户放心后续有人负责。",
          [("Please check the documents and let us know if any corrections are needed.", "请核对单据，如需更正请告知我们。"), ("We will continue to track the shipment and keep you updated on its progress.", "我们会继续跟踪货物并更新进展。"), ("Thank you for your cooperation.", "感谢您的配合。")],
          "清关单据如有错误可能导致延误或额外费用，发送前请让有经验的同事复核。"),
        S("签名", "结构", "签名：让客户知道后续找谁",
          "Best regards,\n[Your Name]\nExport Sales Assistant | [Your Company]",
          "用 Best regards, 收尾并附姓名、职位、公司。发货后客户可能就单据或船期提问，保持联系渠道畅通。",
          [("Best regards,", "此致敬礼"), ("Export Sales Assistant | [Your Company]", "外贸销售助理 | 公司")],
          "如果邮件是由物流/单证同事发出，可在开头说明或抄送对应负责人，避免客户重复询问。"),
    ],
    "fill_blanks": [
        {"answer": "was shipped on", "accepts": ["was dispatched on", "has been shipped on", "shipped on"], "hint": "已于……发货（被动语态，三个词）"},
        {"answer": "MSC AURORA", "accepts": ["msc aurora vessel", "vessel msc aurora"], "hint": "船名（两个词，全大写）"},
        {"answer": "Port of loading", "accepts": ["port of departure", "loading port"], "hint": "装运港（三个词）"},
        {"answer": "Port of discharge", "accepts": ["port of destination", "port of unloading", "discharge port"], "hint": "卸货港（三个词）"},
        {"answer": "Estimated time of arrival", "accepts": ["estimated arrival time"], "hint": "预计到达时间（英文全称，四个词）"},
        {"answer": "Bill of Lading", "accepts": ["bill of lading"], "hint": "海运提单的英文名称（三个词）"},
        {"answer": "marine insurance certificate", "accepts": ["marine insurance policy", "insurance certificate"], "hint": "海运保险单（三个词）"},
        {"answer": "customs clearance", "accepts": ["customs clearing", "customs formalities"], "hint": "清关（两个词）"},
    ],
    "task_checks": [
        {"id": "subject", "label": "主题为发货通知并含订单号或提单号", "any_of": [r"(?=[\s\S]*\b(?:shipment notice|shipping notice|shipping advice|shipment advice|shipment notification)\b)(?=[\s\S]*(?:SM-2027-028|MSCU7824519301))[\s\S]+"], "tip": "主题可写 Shipment Notice – Order SM-2027-028 | B/L No. MSCU7824519301。"},
        {"id": "shipped_date", "label": "明确订单已于 2027 年 1 月 15 日发货", "all_of": [r"\b(?:was|has been|have been|is)\s+(?:shipped|dispatched|sent|loaded)|shipped on|dispatched on", r"(?:15\s+(?:January|Jan\.?)\s+2027|January\s+15,?\s+2027|2027-01-15)"], "tip": "开场写 Order SM-2027-028 was shipped on 15 January 2027。"},
        {"id": "product_qty", "label": "写明产品与数量 2,400 sets", "all_of": [r"\b2[,.]?400\b", r"(?:seagrass|baskets?|sets?)"], "tip": "写明 Handwoven Seagrass Baskets, Set of 3（2,400 sets）。"},
        {"id": "vessel", "label": "写明船名 MSC AURORA 与航次 102E", "all_of": [r"\bMSC\s+AURORA\b", r"\b102E\b"], "tip": "列出 Vessel / Voyage: MSC AURORA / 102E。"},
        {"id": "ports", "label": "写明装运港 Ningbo 与卸货港 Le Havre", "all_of": [r"\bNingbo\b", r"\bLe Havre\b"], "tip": "写清 Port of loading: Ningbo, China 与 Port of discharge: Le Havre, France。"},
        {"id": "eta", "label": "写明预计到港日 2027 年 2 月 22 日", "any_of": [r"\b22\s+(?:February|Feb\.?)\s+2027\b", r"\bFebruary\s+22,?\s+2027\b", r"\b2027-02-22\b"], "tip": "写明 Estimated time of arrival (ETA): 22 February 2027。"},
        {"id": "bl_number", "label": "写明提单号 MSCU7824519301", "any_of": [r"\bMSCU\s?7824519301\b"], "tip": "逐字符核对并写出 Bill of Lading No.: MSCU7824519301。"},
        {"id": "core_docs", "label": "说明随附商业发票与装箱单", "all_of": [r"\bcommercial invoice\b", r"\bpacking list\b"], "tip": "单据至少写明 commercial invoice 与 packing list。"},
        {"id": "supporting_docs", "label": "说明随附提单副本、原产地证与海运保险单", "all_of": [r"\bbill of lading\b|\bB/L\b", r"\bcertificate of origin\b", r"(?:marine\s+)?insurance (?:certificate|policy)"], "tip": "列全单据：copy of the bill of lading, certificate of origin and marine insurance certificate。"},
        {"id": "check_docs", "label": "请客户核对单据，如有更正及时告知", "any_of": [r"\b(?:check|review|verify|examine)\b[\s\S]{0,45}\bdocuments?\b[\s\S]{0,100}\b(?:let us know|inform us|advise us|contact us|tell us|notify us)\b", r"\b(?:let us know|inform us|advise us|tell us|notify us)\b[\s\S]{0,70}\b(?:corrections?|errors?|discrepanc|amend|changes?)\b"], "tip": "写 Please check the documents and let us know if any corrections are needed。"},
        {"id": "tracking", "label": "承诺继续跟踪船期并更新进展", "any_of": [r"\b(?:track|monitor|follow)\b[\s\S]{0,50}\b(?:shipment|vessel|cargo|goods|it)\b", r"\bkeep you updated\b[\s\S]{0,40}\b(?:progress|shipment|status)\b", r"\b(?:send|provide) you (?:with )?(?:regular )?updates\b"], "tip": "承诺 We will continue to track the shipment and keep you updated on its progress。"},
    ],
})


# ===========================================================================
# Preparation helpers
# ===========================================================================
_DASHES_RE = re.compile(r"[–—−]")
_SPACE_RE = re.compile(r"\s+")


def normalize_fill(value: Any) -> str:
    """Case/punctuation/space tolerant comparison for fill-in answers."""
    text = str(value or "").strip().lower()
    for old, new in (("’", "'"), ("‘", "'"), ("`", "'"), ("　", " ")):
        text = text.replace(old, new)
    text = _DASHES_RE.sub("-", text)
    text = _SPACE_RE.sub(" ", text)
    text = text.strip(" \t\r\n.,;:!?\"'")
    return text


def _prepare_scenario(raw: dict[str, Any]) -> dict[str, Any]:
    scenario = dict(raw)
    chunks = [step["model_text"] for step in scenario["steps"]]
    full = "\n\n".join(chunks)
    if not chunks[0].startswith("Subject: "):
        raise ValueError(f"{scenario['key']}: first step must be the subject")
    scenario["_model_email"] = full
    scenario["_model_subject"] = chunks[0][len("Subject: "):].strip()
    scenario["_model_body"] = "\n\n".join(chunks[1:])

    template = full
    specs: list[dict[str, Any]] = []
    for index, blank in enumerate(scenario["fill_blanks"], start=1):
        answer = blank["answer"]
        occurrences = template.count(answer)
        if occurrences != 1:
            raise ValueError(f"{scenario['key']}: blank '{answer}' found {occurrences} times, expected exactly once")
        token = f"[[{index}]]"
        template = template.replace(answer, token, 1)
        accepts = {normalize_fill(answer)}
        accepts.update(normalize_fill(item) for item in blank.get("accepts", []))
        accepts.discard("")
        specs.append({
            "id": f"b{index}",
            "token": token,
            "answer": answer,
            "accepts": accepts,
            "hint": blank["hint"],
            "first_word": answer.split()[0],
            "width": max(6, min(34, len(answer) + 1)),
        })
    scenario["_fill_template"] = template
    scenario["_fill_specs"] = specs
    scenario.setdefault("caps_allow", [])
    checks: list[dict[str, Any]] = []
    for check in scenario["task_checks"]:
        checks.append({
            **check,
            "dimension": "task",
            "weight": float(check.get("weight", 1.0)),
            "scope": check.get("scope", "subject" if check["id"] == "subject" else "full"),
        })
    scenario["_checks"] = checks
    scenario["_fill_answer_length"] = len(specs)
    return scenario


SCENARIOS: list[dict[str, Any]] = [_prepare_scenario(raw) for raw in RAW_SCENARIOS]
SCENARIO_MAP: dict[str, dict[str, Any]] = {scenario["key"]: scenario for scenario in SCENARIOS}


def get_scenario(key: str) -> dict[str, Any] | None:
    return SCENARIO_MAP.get(key)


def scenario_list() -> list[dict[str, Any]]:
    return [{
        "key": s["key"], "title": s["title"], "title_en": s["title_en"],
        "level": s["level"], "level_key": s["level_key"], "icon": s["icon"],
        "tag": s["tag"], "minutes": s["minutes"], "summary": s["summary"],
        "company": s["customer"]["company"], "country": s["customer"]["country"],
        "product": next((b["value"] for b in s["brief"] if b["label"] == "产品"), ""),
        "min_words": s["min_words"], "max_words": s["max_words"],
        "word_range": f'{s["min_words"]}–{s["max_words"]}',
        "steps_count": len(s["steps"]), "blanks_count": len(s["_fill_specs"]),
    } for s in SCENARIOS]


WRITING_REMINDERS = [
    "主题写清产品/订单号与明确目的，回复客户时保留 Re:。",
    "用 Dear Ms./Mr. [姓氏], 开头；确认熟络后再用 Hi [名字],。",
    "第一段先说明写信目的，再按要求展开事实或方案。",
    "金额、日期、数量、付款条件用项目符号列清，避免长段落。",
    "提出一个具体、容易执行的下一步，或说明你会主动做什么。",
    "以礼貌结尾收束，并用 Best regards, 加签名；不要写完整篇忘记落款。",
]


def public_scenario(scenario: dict[str, Any]) -> dict[str, Any]:
    """Return everything the frontend needs for the three learning stages.

    Fill answers are deliberately omitted; checking happens through the API.
    """
    return {
        "key": scenario["key"],
        "title": scenario["title"],
        "title_en": scenario["title_en"],
        "level": scenario["level"],
        "level_key": scenario["level_key"],
        "icon": scenario["icon"],
        "tag": scenario["tag"],
        "minutes": scenario["minutes"],
        "summary": scenario["summary"],
        "tone": scenario["tone"],
        "customer": scenario["customer"],
        "context": scenario["context"],
        "brief": scenario["brief"],
        "objective": scenario["objective"],
        "steps": scenario["steps"],
        "model_email": scenario["_model_email"],
        "model_subject": scenario["_model_subject"],
        "model_body": scenario["_model_body"],
        "fill": {
            "template": scenario["_fill_template"],
            "blanks": [{
                "id": b["id"], "hint": b["hint"], "first_word": b["first_word"], "width": b["width"],
            } for b in scenario["_fill_specs"]],
        },
        "writing": {
            "min_words": scenario["min_words"],
            "max_words": scenario["max_words"],
            "word_range": f'{scenario["min_words"]}–{scenario["max_words"]}',
            "checklist": [c["label"] for c in scenario["_checks"] if c["dimension"] == "task"],
            "reminders": WRITING_REMINDERS,
        },
    }


def check_fill_answers(scenario: dict[str, Any], answers: dict[str, Any]) -> dict[str, Any]:
    results: dict[str, bool] = {}
    cleaned: dict[str, str] = {}
    correct = 0
    for spec in scenario["_fill_specs"]:
        raw_value = answers.get(spec["id"], "")
        if raw_value is None:
            raw_value = ""
        if not isinstance(raw_value, str):
            raw_value = str(raw_value)
        raw_value = raw_value.strip()
        if len(raw_value) > 300:
            raw_value = raw_value[:300]
        cleaned[spec["id"]] = raw_value
        ok = normalize_fill(raw_value) in spec["accepts"]
        results[spec["id"]] = ok
        if ok:
            correct += 1
    return {
        "answers": cleaned,
        "results": results,
        "correct_count": correct,
        "total": len(scenario["_fill_specs"]),
        "all_correct": correct == len(scenario["_fill_specs"]),
    }


# ===========================================================================
# Offline writing diagnostic
# ===========================================================================
_WORD_RE = re.compile(r"[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*")
_ALL_CAPS_OK = {
    "FSC", "MOQ", "CIF", "FOB", "EXW", "DDP", "DAP", "CFR", "ETA", "PI", "USD",
    "T/T", "ORIGINAL", "B/L", "AURORA",
}
_CASUAL_WORDS_RE = re.compile(r"\b(?:hey|gonna|wanna|btw|thx|pls|plz|ur|lemme|dunno|kinda|sorta)\b", re.IGNORECASE)
_RUDENESS_RE = re.compile(
    r"\b(?:asap|as soon as possible|you must|you have to|you should have|your fault|not our fault|calm down|immediately now)\b",
    re.IGNORECASE,
)
_COMMON_ERRORS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\blooking forward to hear\b", re.I), "look forward to hearing（to 后接动名词）"),
    (re.compile(r"\bwe are agree\b", re.I), "We agree 或 We are in agreement"),
    (re.compile(r"\bplease kindly\b", re.I), "please 与 kindly 不必叠用，保留一个即可"),
    (re.compile(r"\bsorry for (?:the )?bother\b", re.I), "Sorry to bother you 或 Apologize for the inconvenience"),
    (re.compile(r"\binformations\b", re.I), "information 不可数，不加 s"),
    (re.compile(r"\badvices\b", re.I), "advice 不可数，不加 s"),
    (re.compile(r"\bequipments\b", re.I), "equipment 不可数，不加 s"),
    (re.compile(r"\bmore cheaper\b", re.I), "cheaper 前不再加 more"),
    (re.compile(r"\bcan able to\b", re.I), "can 与 be able to 不叠用"),
    (re.compile(r"\bwill can\b", re.I), "will be able to"),
    (re.compile(r"\bdiscuss about\b", re.I), "discuss 后不加 about"),
    (re.compile(r"\bcontact with (?:you|us|me|him|her|them)\b", re.I), "contact 作动词直接接宾语：contact us"),
    (re.compile(r"\bthank you for your kindly\b", re.I), "Thank you for your kind help / support"),
    (re.compile(r"\bi am writing for\b", re.I), "I am writing to ..."),
    (re.compile(r"\bwe look forward to receive\b", re.I), "look forward to receiving"),
    (re.compile(r"\blooking forward to meet\b", re.I), "look forward to meeting"),
]


def _words(text: str) -> list[str]:
    return _WORD_RE.findall(text or "")


def _matches(pattern: str, text: str) -> bool:
    try:
        return re.search(pattern, text, re.IGNORECASE | re.DOTALL) is not None
    except re.error:
        return False


def _evaluate_pattern_check(check: dict[str, Any], text: str) -> bool:
    any_of = check.get("any_of") or []
    all_of = check.get("all_of") or []
    if any_of and not any(_matches(p, text) for p in any_of):
        return False
    if all_of and not all(_matches(p, text) for p in all_of):
        return False
    return bool(any_of or all_of)


def _result_item(check: dict[str, Any], passed: bool, tip: str | None = None) -> dict[str, Any]:
    return {
        "id": check["id"],
        "dimension": check.get("dimension", "task"),
        "label": check["label"],
        "passed": bool(passed),
        "weight": float(check.get("weight", 1.0)),
        "tip": tip if tip is not None else check.get("tip", ""),
    }


def analyze_writing(scenario: dict[str, Any], subject: str, body: str) -> dict[str, Any]:
    """Produce an explainable practice diagnosis for an independently written email."""
    subject = (subject or "").strip()
    body = (body or "").strip()
    full = subject + "\n" + body
    items_by_dimension: dict[str, list[dict[str, Any]]] = {d["key"]: [] for d in DIMENSIONS}

    # ---- Task-specific fact checks --------------------------------------
    for check in scenario["_checks"]:
        scope_text = subject if check.get("scope") == "subject" else full
        passed = _evaluate_pattern_check(check, scope_text)
        items_by_dimension["task"].append(_result_item(check, passed))

    # ---- Generic structure checks ---------------------------------------
    lower_subject = subject.lower().strip(" .!")
    subject_ok = (
        len(subject) >= 8 and bool(re.search(r"[A-Za-z]", subject))
        and lower_subject not in {"hello", "hi", "question", "help", "email", "inquiry", "order", "quotation"}
    )
    items_by_dimension["structure"].append(_result_item(
        {"id": "g_subject", "label": "主题具体明确（不是空泛的 Hi / Question）", "weight": 4},
        subject_ok,
        "主题至少 8 个字符，并写清产品/订单与目的；避免只写 Question、Hello 或 Hi。",
    ))
    greeting_ok = bool(re.match(r"^\s*(?:dear|hi|hello)\b", body, re.I))
    items_by_dimension["structure"].append(_result_item(
        {"id": "g_greeting", "label": "正文有得体的称呼", "weight": 4},
        greeting_ok,
        "正文第一行写称呼，例如 Dear Ms. Weber, / Dear Mr. Brooks, / Hi Anna,。",
    ))
    nonempty_lines = [line for line in body.splitlines() if line.strip()]
    paragraphs_ok = len(nonempty_lines) >= 4
    items_by_dimension["structure"].append(_result_item(
        {"id": "g_paragraphs", "label": "层次清晰：称呼、正文、收尾/签名分行或分段", "weight": 4},
        paragraphs_ok,
        "把称呼、开场、关键内容、结尾和签名分开；关键数字可用项目符号逐行列出。",
    ))
    polite_close_ok = bool(re.search(
        r"\b(?:look(?:ing)? forward|let (?:me|us) know if you (?:have|need) any (?:questions|further information|further details)|"
        r"thank(?:s| you) (?:again )?for your (?:time|attention|consideration|patience|understanding|cooperation|prompt reply|interest|help)|"
        r"appreciate your (?:time|patience|understanding|cooperation|prompt reply|trust)|"
        r"we appreciate your (?:order|patience|understanding|cooperation|prompt reply))\b",
        body, re.I,
    ))
    items_by_dimension["structure"].append(_result_item(
        {"id": "g_polite_close", "label": "有礼貌的结束语或期待下一步的表达", "weight": 4},
        polite_close_ok,
        "结尾可用 I look forward to hearing from you. / Please let me know if you have any questions. / Thank you for your patience and understanding.",
    ))
    signoff_ok = bool(re.search(
        r"(?im)\b(?:best regards|kind regards|warm regards|sincerely|best wishes|yours sincerely)\b\s*,?\s*(?:\n+\s*|\s+)\S+",
        body,
    ))
    items_by_dimension["structure"].append(_result_item(
        {"id": "g_signoff", "label": "有结束语和签名落款", "weight": 4},
        signoff_ok,
        "结尾另起一行写 Best regards, 或 Kind regards,，再签上姓名（可加职位与公司）。",
    ))

    # ---- Generic tone checks --------------------------------------------
    polite_markers = bool(re.search(
        r"\b(?:please|could you|would you|thank you|thanks|appreciate|grateful|kindly|it would be appreciated)\b",
        full, re.I,
    ))
    items_by_dimension["tone"].append(_result_item(
        {"id": "g_polite", "label": "使用 please / could you / thank you 等礼貌表达", "weight": 5},
        polite_markers,
        "商务请求尽量用 Could you please...? / Would you be available...? / We would appreciate it if...，并保留 thank you。",
    ))
    rude_matches = sorted({m.group(0).lower() for m in _RUDENESS_RE.finditer(full)})
    items_by_dimension["tone"].append(_result_item(
        {"id": "g_no_rude", "label": "没有生硬催促、指责或施压措辞", "weight": 5},
        not rude_matches,
        "把 ASAP、as soon as possible 换成明确日期；把 you must / your fault 换成客观事实 + 礼貌请求。检测到：" + "、".join(rude_matches),
    ))
    casual_matches = sorted({m.group(0).lower() for m in _CASUAL_WORDS_RE.finditer(full)})
    excessive_exclaim = body.count("!") > 1 or subject.count("!") > 0
    tone_professional_ok = not casual_matches and not excessive_exclaim
    tone_tip = "避免 gonna / wanna / pls / thx 等口语缩写以及多个感叹号；用完整、克制的商务表达。"
    if casual_matches:
        tone_tip += " 检测到口语化表达：" + "、".join(casual_matches) + "。"
    elif excessive_exclaim:
        tone_tip += " 检测到多个感叹号或主题中的感叹号，建议改为平实陈述。"
    items_by_dimension["tone"].append(_result_item(
        {"id": "g_professional", "label": "措辞专业克制，无口语缩写或过多感叹号", "weight": 5},
        tone_professional_ok, tone_tip,
    ))

    # ---- Generic language checks ----------------------------------------
    words = _words(body)
    word_count = len(words)
    min_words, max_words = scenario["min_words"], scenario["max_words"]
    word_count_ok = min_words <= word_count <= max_words
    if word_count < min_words:
        wc_tip = f"正文约 {word_count} 词，低于建议范围 {min_words}–{max_words} 词；检查是否遗漏关键信息或下一步。"
    elif word_count > max_words:
        wc_tip = f"正文约 {word_count} 词，高于建议范围 {min_words}–{max_words} 词；尝试删去重复表达，让邮件更易读。"
    else:
        wc_tip = f"正文约 {word_count} 词，处于建议范围 {min_words}–{max_words} 词内。"
    items_by_dimension["language"].append(_result_item(
        {"id": "g_word_count", "label": f"正文词数在建议范围 {min_words}–{max_words} 词", "weight": 5},
        word_count_ok, wc_tip,
    ))
    sentence_counts: list[int] = []
    for segment in re.split(r"[.!?]+|\n+", body):
        count = len(_words(segment))
        if count >= 3:
            sentence_counts.append(count)
    avg_sentence = round(sum(sentence_counts) / len(sentence_counts), 1) if sentence_counts else 0.0
    longest_sentence = max(sentence_counts) if sentence_counts else 0
    sentence_ok = bool(sentence_counts) and avg_sentence <= 28.0 and longest_sentence <= 48
    items_by_dimension["language"].append(_result_item(
        {"id": "g_sentence", "label": "句子长度适中、便于快速阅读", "weight": 4},
        sentence_ok,
        f"当前平均句长约 {avg_sentence} 词，最长 {longest_sentence} 词。建议平均不超过 28 词、单句不超过 48 词；过长的句子拆成两三句，并多用项目符号列数字。",
    ))
    found_errors: list[str] = []
    for pattern, advice in _COMMON_ERRORS:
        match = pattern.search(full)
        if match:
            found_errors.append(f"“{match.group(0)}” → {advice}")
    errors_ok = not found_errors
    error_tip = "未发现内置高频错误词表中的问题。" if errors_ok else "发现常见表达问题：" + "；".join(found_errors) + "。"
    items_by_dimension["language"].append(_result_item(
        {"id": "g_common_errors", "label": "未命中内置高频语法/搭配错误", "weight": 4},
        errors_ok, error_tip,
    ))
    caps_allow = _ALL_CAPS_OK | {str(x).upper() for x in scenario.get("caps_allow", [])}
    loud_words = sorted({
        token for token in re.findall(r"\b[A-Z]{4,}\b", full) if token not in caps_allow
    })
    caps_ok = not loud_words and body.count("!") <= 1
    caps_tip = "避免把 PLEASE、URGENT 等整词大写或多个感叹号来表达情绪；需要强调时用日期、事实与礼貌措辞。"
    if loud_words:
        caps_tip += " 检测到全大写词：" + "、".join(loud_words) + "。"
    items_by_dimension["language"].append(_result_item(
        {"id": "g_caps", "label": "大小写与感叹号使用克制", "weight": 2},
        caps_ok, caps_tip,
    ))

    # ---- Score & narrative ----------------------------------------------
    dimension_results: list[dict[str, Any]] = []
    suggestions: list[dict[str, str]] = []
    strengths: list[str] = []
    for dim in DIMENSIONS:
        items = items_by_dimension[dim["key"]]
        total_weight = sum(item["weight"] for item in items)
        passed_weight = sum(item["weight"] for item in items if item["passed"])
        score = int(round(dim["max_score"] * passed_weight / total_weight)) if total_weight else 0
        dimension_results.append({
            **dim, "score": score, "items": items,
            "passed": passed_weight == total_weight,
        })
        for item in items:
            if item["passed"]:
                if dim["key"] in ("task", "structure") and len(strengths) < 7:
                    strengths.append(item["label"])
            else:
                suggestions.append({"dimension": dim["label"], "label": item["label"], "tip": item["tip"]})
    total_score = sum(d["score"] for d in dimension_results)
    if total_score >= 90:
        level, level_key = "表现优秀，业务可用", "excellent"
        summary = "这封邮件在关键信息、结构、语气和语言上都完成得很好，已经接近可以直接发给客户的水平。可以再读一遍，检查每个数字和日期是否与订单一致。"
    elif total_score >= 75:
        level, level_key = "良好，接近业务可用", "good"
        summary = "整体结构完整、语气得体，已经具备一封专业商务邮件的骨架。优先按下方建议补齐遗漏的细节，再提交一版对比进步。"
    elif total_score >= 60:
        level, level_key = "基本达标，仍需打磨", "pass"
        summary = "你抓住了邮件的基本框架，但关键事实、语气或语言细节还有遗漏。建议逐条对照任务清单修改后重新提交。"
    else:
        level, level_key = "建议回看带写后再练", "retry"
        summary = "这封邮件目前还没有完成情境要求。先回到带写讲解看看每一步为什么这样写，再完成填词并重写一版；犯错是练习的一部分。"
    if suggestions:
        summary += f" 当前有 {len(suggestions)} 项可优先改进，其中最关键的是：{suggestions[0]['label']}。"
    else:
        summary += " 所有检查项均已通过。"
    return {
        "score": total_score,
        "level": level,
        "level_key": level_key,
        "dimensions": dimension_results,
        "strengths": strengths,
        "suggestions": suggestions,
        "summary": summary,
        "word_count": word_count,
        "word_range": f"{min_words}–{max_words}",
        "sentence_count": len(sentence_counts),
        "average_sentence_words": avg_sentence,
        "disclaimer": "这是离线规则诊断，侧重关键信息、结构与常见表达，不等同于正式英语考试、完整语法审核或老师的人工评分。",
    }


def validate_content() -> None:
    """Sanity-check authored content; called by tests and optionally at startup."""
    keys = [s["key"] for s in SCENARIOS]
    if len(keys) != len(set(keys)):
        raise ValueError("duplicate scenario keys")
    for scenario in SCENARIOS:
        if len(scenario["fill_blanks"]) < 6:
            raise ValueError(f"{scenario['key']}: expected at least 6 blanks")
        if not any(c["dimension"] == "task" for c in scenario["_checks"]):
            raise ValueError(f"{scenario['key']}: task checks missing")
        model_feedback = analyze_writing(
            scenario, scenario["_model_subject"], scenario["_model_body"]
        )
        if model_feedback["score"] < 90:
            failed = [
                f"{i['dimension']}:{i['label']} — {i['tip']}"
                for d in model_feedback["dimensions"] for i in d["items"] if not i["passed"]
            ]
            raise ValueError(
                f"{scenario['key']}: model email scores only {model_feedback['score']}: "
                + " | ".join(failed)
            )
