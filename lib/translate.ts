import translationsData from "./translations.json";

const dictionary = translationsData as Record<string, string>;
const normalizedDictionary = Object.fromEntries(
  Object.entries(dictionary).map(([key, value]) => [key.trim().replace(/\s+/g, " "), value]),
);
const months: Record<string, string> = {
  Jan: "জানু", Feb: "ফেব্রু", Mar: "মার্চ", Apr: "এপ্রি",
  May: "মে", Jun: "জুন", Jul: "জুলা", Aug: "আগ",
  Sep: "সেপ্টে", Oct: "অক্টো", Nov: "নভে", Dec: "ডিসে",
};

function banglaDigits(value: string) {
  return value.replace(/[0-9]/g, (n) => "০১২৩৪৫৬৭৮৯"[Number(n)]);
}

function banglaTime(value: string) {
  return banglaDigits(value).replace(/\bam\b/g, "পূর্বাহ্ণ").replace(/\bpm\b/g, "অপরাহ্ণ");
}

// These messages contain hotel settings or dates, so their complete text is
// not a fixed dictionary key. Keep the supplied names and addresses intact.
function translatePublicMessage(value: string): string | undefined {
  let m: RegExpMatchArray | null;
  if ((m = value.match(/^(\d+) nights? · (\d+) guests? · (\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})$/))) {
    return `${banglaDigits(m[1])} রাত · ${banglaDigits(m[2])} জন অতিথি · ${banglaDigits(m[3])} থেকে ${banglaDigits(m[4])}`;
  }
  if ((m = value.match(/^(.+) · Guest portal$/i))) return `${m[1]} · অতিথি পোর্টাল`;
  if ((m = value.match(/^(\d{1,2}:\d{2} [ap]m)$/))) return banglaTime(m[1]);
  if ((m = value.match(/^Room (\d+) · (Single|Double|Deluxe|Family) Room$/))) {
    return `রুম ${m[1]} · ${translateBangla(m[2])} রুম`;
  }
  if ((m = value.match(/^(Single|Double|Deluxe|Family) room$/))) return `${translateBangla(m[1])} রুম`;
  if ((m = value.match(/^Check-in starts at (.+?) and check-out is by (.+?)\. Tell the front desk if you expect a late arrival and we will keep your room ready\.$/))) {
    return `চেক-ইন ${banglaTime(m[1])} থেকে এবং চেক-আউট ${banglaTime(m[2])} এর মধ্যে। দেরিতে পৌঁছালে ফ্রন্ট ডেস্ককে জানান, আমরা আপনার রুম প্রস্তুত রাখব।`;
  }
  if ((m = value.match(/^Check-in starts at (.+?) and check-out is by (.+?)\. If you arrive on an early bus or train, leave your bags at the desk while your room is prepared\.$/))) {
    return `চেক-ইন ${banglaTime(m[1])} থেকে এবং চেক-আউট ${banglaTime(m[2])} এর মধ্যে। বাস বা ট্রেনে আগে পৌঁছালে রুম প্রস্তুত হওয়া পর্যন্ত ব্যাগ ডেস্কে রাখতে পারেন।`;
  }
  if ((m = value.match(/^We are at (.+?)\. Rickshaws and CNG auto-rickshaws from the bus stand take about 5–10 minutes\. Call the front desk if you need help with directions\.$/))) {
    return `আমাদের ঠিকানা ${m[1]}। বাসস্ট্যান্ড থেকে রিকশা বা সিএনজিতে প্রায় ৫–১০ মিনিট লাগে। পথনির্দেশের জন্য ফ্রন্ট ডেস্কে ফোন করুন।`;
  }
  if ((m = value.match(/^We are at (.+?) — a short rickshaw ride from the river ghat and the local bus stand\.$/))) {
    return `আমাদের ঠিকানা ${m[1]}। নদীর ঘাট ও স্থানীয় বাসস্ট্যান্ড থেকে অল্প রিকশাপথ।`;
  }
  if ((m = value.match(/^(.+?) is a small, independent hotel at (.+?)\. We look after travellers, families and people working away from home\.$/))) {
    return `${m[1]} একটি ছোট স্বতন্ত্র হোটেল, ${m[2]} এলাকায় অবস্থিত। আমরা ভ্রমণকারী, পরিবার ও বাড়ির বাইরে কর্মরত অতিথিদের সেবা দিই।`;
  }
  if ((m = value.match(/^Thoughtful everyday essentials inside (.+?), plus landmarks and riverfront spots within minutes of our front door\.$/))) {
    return `${m[1]}-এ দৈনন্দিন প্রয়োজনীয় সুবিধা এবং কাছেই দর্শনীয় স্থান ও নদীর পাড় ঘোরার সুযোগ।`;
  }
  if ((m = value.match(/^See (\d+) rooms?$/))) return `${banglaDigits(m[1])}টি রুম দেখুন`;
  if ((m = value.match(/^(All|Upcoming|Past) \((\d+)\)$/))) {
    const labels: Record<string, string> = { All: "সব", Upcoming: "আসন্ন", Past: "আগের" };
    return `${labels[m[1]]} (${banglaDigits(m[2])})`;
  }
  if ((m = value.match(/^(From|By|Check-in from|Check-out by) (\d{1,2}:\d{2} [ap]m)$/))) {
    const labels: Record<string, string> = { From: "থেকে", By: "এর মধ্যে", "Check-in from": "চেক-ইন থেকে", "Check-out by": "চেক-আউটের শেষ সময়" };
    return `${labels[m[1]]} ${banglaTime(m[2])}`;
  }
  if ((m = value.match(/^Completed stay · Thank you for choosing (.+)\.$/))) return `থাকা সম্পন্ন · ${m[1]} বেছে নেওয়ার জন্য ধন্যবাদ।`;
  if ((m = value.match(/^(?:Confirmed · )?Check-in from (.+?) at our (.+?) reception\.$/))) {
    return `${value.startsWith("Confirmed") ? "নিশ্চিত · " : ""}${m[2]} রিসেপশনে ${banglaTime(m[1])} থেকে চেক-ইন করুন।`;
  }
  if ((m = value.match(/^Send a new code \((\d+)s\)$/))) return `নতুন কোড পাঠান (${banglaDigits(m[1])} সেকেন্ড)`;
  if ((m = value.match(/^Room (\d+)(.*)$/))) return `রুম ${m[1]}${m[2]}`;
  return undefined;
}

// Match complete messages so guest names and other entered data remain intact.
export function translateBangla(value: string): string {
  if (value.includes("\n")) return value.split("\n").map(translateBangla).join("\n");
  const clean = value.trim().replace(/\s+/g, " ");
  if (!clean) return value;
  let result = Object.hasOwn(dictionary, clean)
    ? dictionary[clean]
    : Object.hasOwn(normalizedDictionary, clean)
      ? normalizedDictionary[clean]
      : undefined;
  if (result === undefined) {
    let match: RegExpMatchArray | null;
    if ((match = clean.match(/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: (\d{4}))?$/))) {
      result = [banglaDigits(match[1]), months[match[2]], match[3] && banglaDigits(match[3])].filter(Boolean).join(" ");
    } else if ((match = clean.match(/^to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: \d{4})?)$/))) {
      result = "থেকে " + translateBangla(match[1]);
    } else if ((match = clean.match(/^(\d+) nights?$/))) {
      result = banglaDigits(match[1]) + " রাত";
    } else if ((match = clean.match(/^(\d+) (room|rooms|booking|bookings|stay|stays)$/))) {
      result = banglaDigits(match[1]) + " " + (match[2].startsWith("room") ? "রুম" : match[2].startsWith("booking") ? "বুকিং" : "থাকা");
    } else if ((match = clean.match(/^View booking for (.+)$/))) {
      result = match[1] + "-এর বুকিং দেখুন";
    } else if ((match = clean.match(/^No deposit\s*[·•�-]\s*(৳[\d,]+) due at hotel$/))) {
      result = "কোনো অগ্রিম নেই · হোটেলে বাকি " + match[1];
    } else if ((match = clean.match(/^(৳[\d,]+) (deposit|expected deposit)\s*[·•�-]\s*(৳[\d,]+) balance$/))) {
      result = match[1] + (match[2] === "deposit" ? " জমা" : " সম্ভাব্য জমা") + " · বাকি " + match[3];
    } else if ((match = clean.match(/^Ran night audit for (\d{4}-\d{2}-\d{2}) \((\d+) no-shows?\)$/))) {
      result = banglaDigits(match[1]) + " তারিখের নাইট অডিট সম্পন্ন (" + banglaDigits(match[2]) + " জন অনুপস্থিত)";
    } else if ((match = clean.match(/^Checked out (.+)$/))) {
      result = match[1] + "-এর চেক-আউট সম্পন্ন";
    }
  }
  if (result === undefined) result = translatePublicMessage(clean);
  if (result === undefined) return value;
  const leading = value.match(/^\s*/)?.[0] ?? "";
  const trailing = value.match(/\s*$/)?.[0] ?? "";
  return leading + result + trailing;
}
export function translateAuditSummary(value: string): string {
  let m: RegExpMatchArray | null;
  if (value === "Updated hotel settings") return "হোটেলের সেটিংস হালনাগাদ করা হয়েছে";
  if ((m = value.match(/^(Cancelled|Checked in) booking (.+)$/))) {
    return "বুকিং " + m[2] + (m[1] === "Cancelled" ? " বাতিল করা হয়েছে" : " চেক-ইন করা হয়েছে");
  }
  if ((m = value.match(/^Confirmed booking (.+)$/))) return "বুকিং " + m[1] + " নিশ্চিত করা হয়েছে";
  if ((m = value.match(/^Deleted user (.+)$/))) return "ব্যবহারকারী মুছে ফেলা হয়েছে: " + m[1];
  if ((m = value.match(/^(Banned|Unbanned) (.+)$/))) return m[1] === "Banned" ? "নিষিদ্ধ করা হয়েছে: " + m[2] : "নিষেধাজ্ঞা প্রত্যাহার করা হয়েছে: " + m[2];
  if ((m = value.match(/^Signed out (.+) everywhere$/))) return "সব ডিভাইস থেকে সাইন আউট করা হয়েছে: " + m[1];
  if ((m = value.match(/^Marked (email|phone) verified for (.+)$/))) return m[2] + "-এর " + (m[1] === "email" ? "ইমেইল" : "ফোন") + " যাচাইকৃত হিসেবে চিহ্নিত হয়েছে";
  if ((m = value.match(/^Updated notes for (.+)$/))) return m[1] + "-এর নোট হালনাগাদ হয়েছে";
  if ((m = value.match(/^Changed (.+) from (.+) to (.+)$/))) return m[1] + "-এর ভূমিকা " + translateBangla(m[2]) + " থেকে " + translateBangla(m[3]) + " করা হয়েছে";
  if ((m = value.match(/^Created (admin|staff) account for (.+)$/))) return m[2] + "-এর জন্য " + translateBangla(m[1]) + " অ্যাকাউন্ট তৈরি হয়েছে";
  if ((m = value.match(/^(Created|Updated|Deleted) room (.+)$/))) {
    return "রুম " + m[2] + ({Created:" তৈরি করা হয়েছে", Updated:" হালনাগাদ করা হয়েছে", Deleted:" মুছে ফেলা হয়েছে"}[m[1] as "Created" | "Updated" | "Deleted"]);
  }
  if ((m = value.match(/^(Changed|Removed) image for room (.+)$/))) return "রুম " + m[2] + (m[1] === "Changed" ? "-এর ছবি পরিবর্তন করা হয়েছে" : "-এর ছবি সরানো হয়েছে");
  if ((m = value.match(/^Changed booking (.+) to (.+)$/))) return "বুকিং " + m[1] + "-এর অবস্থা " + translateBangla(m[2]) + " করা হয়েছে";
  if ((m = value.match(/^Ran night audit for (\d{4}-\d{2}-\d{2}) \((\d+) no-shows, revenue (.+)\)$/))) return banglaDigits(m[1]) + " তারিখের নাইট অডিট সম্পন্ন (" + banglaDigits(m[2]) + " জন অনুপস্থিত, আয় " + m[3] + ")";
  if ((m = value.match(/^Checked out (.+)$/))) return m[1] + "-এর চেক-আউট সম্পন্ন";
  return value;
}
