// Ready-to-send messages for each step, filled in from the application.
// The owner copies one into the official LINE or opens it as an email.
import { formatYmd, reviewDueDate } from "@/lib/due";
import { stageOf, type Stage } from "@/lib/next-action";
import { DISCLAIMER, LINE_NAME, LINE_URL, PROVIDER, SERVICE_NAME, SIGNATURE, planById, priceLabel, REVIEW_TERM, isPlanId } from "@/lib/public";

export type MessageTemplate = {
  id: "accept" | "payment-reminder" | "materials" | "materials-reminder" | "started" | "delivery" | "decline";
  title: string;
  /** The step this message belongs to; the matching one is shown first. */
  stage: Stage;
  subject: string;
  body: string;
};

type Row = {
  receipt_no: string;
  plan: string;
  price_ex: number;
  price_in: number;
  applicant_name: string;
  status: string;
  created_at: string | Date;
  invoice_sent_at: string | null;
  paid_at: string | null;
  materials_received_at: string | null;
};

function sign(): string[] {
  return ["", `${SERVICE_NAME}　${SIGNATURE}`, `提供：${PROVIDER}`];
}

export function messageTemplates(row: Row): MessageTemplate[] {
  const plan = planById(row.plan);
  const planName = plan?.name ?? row.plan;
  const price = priceLabel(row.price_ex, row.price_in);
  const term = isPlanId(row.plan) ? REVIEW_TERM[row.plan].label : "";
  const due = reviewDueDate(row.plan, row.materials_received_at);
  const head = [`${row.applicant_name} 様`, "", `${SERVICE_NAME}の${SIGNATURE}です。`];
  const ref = `受付番号：${row.receipt_no}`;
  const subject = (text: string) => `【${SERVICE_NAME}】${text}（受付番号 ${row.receipt_no}）`;

  const all: MessageTemplate[] = [
    {
      id: "accept",
      title: "お受けする連絡と請求書の送付",
      stage: "new",
      subject: subject("お申込みをお受けします"),
      body: [
        ...head,
        "お申込みありがとうございます。内容を確認し、お受けできることになりました。",
        "",
        ref,
        `プラン：${planName}`,
        `料金：${price}`,
        "",
        `${PROVIDER}から請求書をお送りします。銀行振込での前払いです。請求書に記載の期日までにお振込みください。`,
        "ご入金を確認できましたら、ひな形と記入例、打ち合わせまでの進め方のご案内をお送りします。",
        "ひな形と記入例をお送りした後は、ご返金ができなくなります。あらかじめご了承ください。",
        "",
        "ご不明な点は、このメッセージへそのままご返信ください。",
        ...sign(),
      ].join("\n"),
    },
    {
      id: "payment-reminder",
      title: "ご入金のお知らせ（まだの場合）",
      stage: "invoiced",
      subject: subject("ご入金のご確認"),
      body: [
        ...head,
        "先日お送りした請求書について、ご入金をまだ確認できておりません。",
        "行き違いでお振込み済みの場合は、ご容赦ください。",
        "",
        ref,
        `プラン：${planName}`,
        `料金：${price}`,
        "",
        "請求書が届いていない、期日のご相談がある、といった場合は、このメッセージへご返信ください。",
        ...sign(),
      ].join("\n"),
    },
    {
      id: "materials",
      title: "入金の確認とひな形のお届け",
      stage: "paid",
      subject: subject("ご入金を確認しました"),
      body: [
        ...head,
        "ご入金を確認しました。ありがとうございます。",
        "",
        ref,
        `プラン：${planName}`,
        "",
        "ひな形と記入例をお送りします。ご自身でご記入のうえ、お送りください。書き方で迷うところは、いつでもご相談ください。",
        "ご記入済みの資料を受け取りましたら、オンライン打ち合わせ（1回）の日程をご相談します。一緒に資料を精査し、ブラッシュアップします。",
        `打ち合わせの目安：${term}`,
        "",
        "マイナンバー、口座番号、身分証など、資料づくりに要らない情報は送らないでください。",
        "分からない項目は空欄のままで構いません。一緒に考えます。",
        ...sign(),
      ].join("\n"),
    },
    {
      id: "materials-reminder",
      title: "ご記入済み資料のお願い（まだの場合）",
      stage: "paid",
      subject: subject("ご記入済みの資料について"),
      body: [
        ...head,
        "ご記入いただいた資料を、まだ受け取れておりません。",
        "行き違いでお送りいただいている場合は、ご容赦ください。",
        "",
        ref,
        "",
        "書きにくいところがあれば、分かる範囲だけで構いません。書き方は一緒に考えます。",
        "ご記入済みの資料がそろった日から、打ち合わせの目安を数え始めます。",
        ...sign(),
      ].join("\n"),
    },
    {
      id: "started",
      title: "資料の受領と打ち合わせのご相談",
      stage: "working",
      subject: subject("資料を受け取りました"),
      body: [
        ...head,
        "ご記入いただいた資料を受け取りました。ありがとうございます。拝見したうえで、オンラインの打ち合わせで一緒に精査し、ブラッシュアップしましょう。ご都合のよい日時の候補を、2つか3つお知らせください。",
        "",
        ref,
        `プラン：${planName}`,
        due ? `打ち合わせの目安：${formatYmd(due)}（${term}）` : `打ち合わせの目安：${term}`,
        "",
        "途中で確認したい点が出たときは、こちらからご連絡します。",
        ...sign(),
      ].join("\n"),
    },
    {
      id: "delivery",
      title: "打ち合わせ後のまとめ",
      stage: "working",
      subject: subject("打ち合わせのまとめ"),
      body: [
        ...head,
        "先日は打ち合わせのお時間をいただき、ありがとうございました。一緒に確認した直しどころを、あらためてお送りします。",
        "",
        ref,
        `プラン：${planName}`,
        "",
        "直しを反映して仕上げるのは、お客様ご自身です。金融機関へ持ち込む前に、数字とお名前、日付にお間違いがないか、ご自身の目で一度お確かめください。",
        "",
        "かばんの中身、そろいました。いってらっしゃいませ。いいご報告、お待ちしております。",
        "",
        `※${DISCLAIMER}`,
        ...sign(),
      ].join("\n"),
    },
    {
      id: "decline",
      title: "お受けできない場合の連絡",
      stage: "new",
      subject: subject("お申込みについて"),
      body: [
        ...head,
        "お申込みありがとうございます。内容を拝見しましたが、今回はお受けすることができません。",
        "ご期待に沿えず申し訳ありません。",
        "",
        ref,
        "",
        "請求書はお送りしませんので、お支払いは発生しません。",
        `別の形でのご相談は、公式LINE「${LINE_NAME}」（${LINE_URL}）へお寄せください。`,
        ...sign(),
      ].join("\n"),
    },
  ];
  const stage = stageOf(row);
  return [...all.filter((item) => item.stage === stage), ...all.filter((item) => item.stage !== stage)];
}

export function mailtoHref(email: string, template: { subject: string; body: string }): string {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(template.subject)}&body=${encodeURIComponent(template.body.replace(/\n/g, "\r\n"))}`;
}
