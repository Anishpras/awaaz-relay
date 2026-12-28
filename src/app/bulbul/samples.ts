export const samples = [
  {
    id: "01",
    name: "Papa and chai",
    language: "hi-IN",
    words: "पापा, अभी पक्का नहीं पता। मेरे लिए थोड़ी चाय बचा लेना।",
    feedback:
      "V4 was my pick for this everyday Hindi reply. Compare it with the same words in sample 02.",
    preferred: 4,
    old: 1539,
    new: 836,
  },
  {
    id: "02",
    name: "Hesitation",
    language: "hi-IN",
    words: "पापा, अभी पक्का नहीं पता... मेरे लिए थोड़ी चाय बचा लेना।",
    feedback:
      "With the three dots after “पता”, v4 sounded like it was acting out the hesitation. V3 kept the sentence flowing, even with the pause.",
    preferred: 3,
    old: 894,
    new: 811,
  },
  {
    id: "03",
    name: "Roman Hindi",
    language: "hi-IN",
    words: "Papa, abhi pakka nahi pata. Mere liye thodi chai bacha lena.",
    feedback:
      "I preferred v4 again when the Hindi was written in English letters.",
    preferred: 4,
    old: 978,
    new: 668,
  },
  {
    id: "04",
    name: "Hinglish and time",
    language: "hi-IN",
    words: "पापा, मेरी follow-up appointment 5:30 PM पर है। Please wait मत करना।",
    feedback:
      "V4 gave the comma after “पापा” a clearer beat. In v3, the greeting ran into the rest of the sentence.",
    preferred: 4,
    old: 1055,
    new: 679,
  },
  {
    id: "05",
    name: "A question",
    language: "hi-IN",
    words: "माँ, तुमने खाना खाया? सच में?",
    feedback:
      "V4 was much better here. The short follow-up, “सच में?” (“Really?”), is the part I’d replay.",
    preferred: 4,
    old: 688,
    new: 471,
  },
  {
    id: "06",
    name: "A correction",
    language: "en-IN",
    words: "I said fifteen, not fifty. Could you say it back to me?",
    feedback:
      "V3 put a little too much force behind the correction. “Fifteen, not fifty” sounded slightly aggressive. V4 got the point across more calmly.",
    preferred: 4,
    old: 802,
    new: 582,
  },
  {
    id: "07",
    name: "A name and a place",
    language: "hi-IN",
    words: "श्रेयांश, क्या तुम ऋषिकेश पहुँच गए?",
    feedback:
      "V3 sounded startled, as if reaching Rishikesh was surprising. V4 sounded like someone simply checking whether Shreyansh had arrived.",
    preferred: 4,
    old: 710,
    new: 569,
  },
  {
    id: "08",
    name: "Price and date",
    language: "hi-IN",
    words: "टिकट ₹450 का है। शनिवार, 26 दिसंबर को सुबह 7:15 बजे निकलना है।",
    feedback:
      "I strongly preferred v3. The price, date and departure time sounded like one person telling another about a trip. V4’s rhythm felt unnatural.",
    preferred: 3,
    old: 1621,
    new: 1004,
  },
  {
    id: "09",
    name: "A quiet request",
    language: "en-IN",
    words: "I’m here, Dad. Give me a moment, please. I’m still typing.",
    feedback:
      "V4 got through the line faster, but the voice felt less human. I preferred v3 for a quiet request to Dad.",
    preferred: 3,
    old: 1524,
    new: 622,
  },
  {
    id: "10",
    name: "Changing your mind",
    language: "hi-IN",
    words: "हाँ... नहीं, रुको। शायद कल। मैं अभी वादा नहीं कर सकता।",
    feedback:
      "This was the biggest gap for me. V3 let me hear the speaker change their mind. There was a pause after “हाँ”, a little surprise in “नहीं, रुको”, then uncertainty in “शायद कल”. V4 lost those shifts. I’d use v3 for this line.",
    preferred: 3,
    old: 979,
    new: 655,
  },
] as const;
