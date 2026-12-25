const PROMPTS = {
  'General Presentation': {
    English: [
      'Good morning everyone. Today, I am going to share my thoughts on an interesting topic.',
      'Communication is not only about speaking, but also about expressing ideas clearly.',
      'Confidence plays an important role in delivering an effective presentation.',
      'Let us look at the key points that will help us understand this subject better.',
      'Maintaining steady eye contact helps build trust and keeps the audience engaged.',
      'In conclusion, consistent practice is the most reliable way to improve how we present.',
    ],
    Hindi: [
      'सुप्रभात सभी को। आज मैं एक महत्वपूर्ण विषय पर अपने विचार साझा करने जा रहा हूँ।',
      'प्रभावी संवाद का अर्थ केवल बोलना नहीं, बल्कि अपने विचारों को स्पष्ट रूप से व्यक्त करना है।',
      'एक शानदार प्रस्तुति देने में आत्मविश्वास बहुत बड़ी भूमिका निभाता है।',
      'आइए अब उन मुख्य बिंदुओं पर ध्यान देते हैं जो इस विषय को समझने में मदद करेंगे।',
      'दर्शकों से आँखों का संपर्क बनाए रखने से आपका संदेश अधिक प्रभावशाली लगता है।',
      'अंत में, नियमित अभ्यास ही प्रस्तुति कौशल को बेहतर बनाने का सबसे अच्छा तरीका है।',
    ],
    Hinglish: [
      'Good morning everyone. Aaj main ek bahut hi interesting topic par apne thoughts share karne ja raha hoon.',
      'Communication ka matlab sirf bolna nahi hota, balki apne ideas ko clearly express karna bhi hota hai.',
      'Ek effective presentation dene mein confidence bahut important role play karta hai.',
      'Chaliye un key points ko samajhte hain jo is topic ko aur clear banate hain.',
      'Audience ke saath steady eye contact rakhne se aapki baat zyada impactful lagti hai.',
      'Conclusion mein, regular practice hi hamare presentation skills improve karne ka best way hai.',
    ],
  },
  'Self Introduction': {
    English: [
      'Hello everyone, thank you for giving me the opportunity to introduce myself.',
      'I am a dedicated student who enjoys learning new skills and solving practical problems.',
      'Over the past year, I have worked on projects that strengthened my teamwork and communication.',
      'My key strengths include staying calm under pressure and organising my work clearly.',
      'Outside academics, I like exploring technology and improving my public speaking.',
      'I am excited to keep growing, contribute meaningfully, and learn from every new experience.',
    ],
    Hindi: [
      'नमस्ते सभी को, मुझे अपना परिचय देने का अवसर देने के लिए आपका धन्यवाद।',
      'मैं एक मेहनती विद्यार्थी हूँ जिसे नए कौशल सीखना और व्यावहारिक समस्याएँ हल करना पसंद है।',
      'पिछले वर्ष मैंने ऐसे प्रोजेक्ट्स पर काम किया जिनसे मेरी टीमवर्क और संवाद क्षमता मजबूत हुई।',
      'मेरी मुख्य ताकत दबाव में शांत रहना और अपने काम को सही ढंग से व्यवस्थित करना है।',
      'पढ़ाई के अलावा मुझे नई तकनीक सीखना और अपने बोलने के कौशल को निखारना पसंद है।',
      'मैं लगातार आगे बढ़ने, सीखने और सार्थक योगदान देने के लिए उत्साहित हूँ।',
    ],
    Hinglish: [
      'Hello everyone, mujhe apna introduction dene ka opportunity dene ke liye thank you.',
      'Main ek dedicated student hoon jise nayi skills seekhna aur practical problems solve karna pasand hai.',
      'Pichle kuch time mein maine aise projects par kaam kiya jisse mera teamwork aur communication improve hua.',
      'Meri strengths hain pressure mein calm rehna aur apne kaam ko properly organise karna.',
      'Studies ke alawa mujhe technology explore karna aur public speaking improve karna achha lagta hai.',
      'Main aage bhi seekhte rehne aur har naye experience se grow karne ke liye excited hoon.',
    ],
  },
  'Job Interview': {
    English: [
      'Thank you for having me today. I am genuinely interested in this role and your organisation.',
      'In my recent project, I took ownership of planning tasks and collaborating with my team.',
      'When I face an unfamiliar challenge, I break it down into smaller steps and research solutions.',
      'One area I am actively improving is pacing my speech so my answers remain concise and clear.',
      'I believe my problem-solving mindset and willingness to learn make me a strong fit.',
      'Could you share what success looks like in this role during the first ninety days?',
    ],
    Hindi: [
      'आज मुझे इस साक्षात्कार के लिए आमंत्रित करने के लिए धन्यवाद। मैं इस भूमिका के लिए सचमुच उत्साहित हूँ।',
      'मेरे हाल के प्रोजेक्ट में मैंने कार्यों की योजना बनाने और टीम के साथ मिलकर काम करने की जिम्मेदारी ली।',
      'जब कोई नई चुनौती सामने आती है, तो मैं उसे छोटे हिस्सों में बाँटकर समाधान ढूँढता हूँ।',
      'मैं अपने बोलने की गति को संतुलित रखने पर लगातार काम कर रहा हूँ ताकि मेरे उत्तर स्पष्ट रहें।',
      'मेरी समस्या सुलझाने की सोच और सीखने की इच्छा मुझे इस भूमिका के लिए उपयुक्त बनाती है।',
      'क्या आप बता सकते हैं कि शुरुआती तीन महीनों में इस भूमिका में सफलता के क्या मानदंड होंगे?',
    ],
    Hinglish: [
      'Aaj mujhe yahan invite karne ke liye thank you. Main is role aur aapki company ke liye genuinely excited hoon.',
      'Mere recent project mein maine tasks plan karne aur team ke saath coordinate karne ki responsibility li.',
      'Jab bhi koi new challenge aata hai, main usse small steps mein break karke solution find karta hoon.',
      'Ek area jahan main improve kar raha hoon woh hai apni speaking pace ko balanced aur clear rakhna.',
      'Mujhe lagta hai mera problem-solving mindset aur learning attitude mujhe is role ke liye strong fit banata hai.',
      'Kya aap share kar sakte hain ki first ninety days mein is role mein success kaise measure hoti hai?',
    ],
  },
  'Group Discussion': {
    English: [
      'I would like to begin by highlighting why this topic matters to all of us today.',
      'That is a thoughtful point, and I would like to add another perspective to it.',
      'While there are clear benefits, we should also consider the practical limitations involved.',
      'If we look at real-world examples, balanced implementation usually produces the best outcome.',
      'Let us make sure we hear everyone’s view before summarising our final conclusion.',
      'To wrap up, combining practical planning with open collaboration is the best way forward.',
    ],
    Hindi: [
      'मैं यह बताकर शुरुआत करना चाहूँगा कि यह विषय आज हम सभी के लिए क्यों महत्वपूर्ण है।',
      'आपने बहुत अच्छा बिंदु उठाया है, मैं इसमें एक और दृष्टिकोण जोड़ना चाहूँगा।',
      'जहाँ इसके स्पष्ट लाभ हैं, वहीं हमें इसकी व्यावहारिक चुनौतियों पर भी ध्यान देना चाहिए।',
      'यदि हम वास्तविक उदाहरणों को देखें, तो संतुलित कदम उठाने से ही सबसे बेहतर परिणाम मिलते हैं।',
      'निष्कर्ष निकालने से पहले यह ज़रूरी है कि हम सभी प्रतिभागियों के विचार सुन लें।',
      'सारांश में, व्यावहारिक योजना और आपसी सहयोग के साथ आगे बढ़ना ही सबसे सही रास्ता है।',
    ],
    Hinglish: [
      'Main is baat se start karna chahunga ki ye topic aaj hum sabke liye kyun important hai.',
      'Aapne kaafi achha point rakha hai, main ismein ek aur perspective add karna chahunga.',
      'Jahan iske clear benefits hain, wahan humein practical challenges ko bhi consider karna chahiye.',
      'Agar hum real-world examples dekhein, toh balanced approach se hi best results milte hain.',
      'Final conclusion par aane se pehle humein sabke viewpoints sun lena chahiye.',
      'Summary mein, practical planning aur teamwork ke saath aage badhna hi best way forward hai.',
    ],
  },
};

function getBaseSentences(topicCategory, topicTitle, language = 'English') {
  if (topicCategory === 'Custom Topic') {
    const cleanTopic = (topicTitle || 'my chosen topic').trim();

    if (language === 'Hindi') {
      return [
        `सुप्रभात सभी को। आज मैं "${cleanTopic}" के बारे में अपने विचार साझा करने जा रहा हूँ।`,
        `"${cleanTopic}" आज के समय में एक महत्वपूर्ण विषय है क्योंकि यह हमारे दृष्टिकोण को गहराई देता है।`,
        `इस विषय को समझने के लिए सबसे पहले इसके मुख्य उद्देश्य और महत्व पर ध्यान देना आवश्यक है।`,
        `मेरे अनुभव और समझ के अनुसार, "${cleanTopic}" से जुड़े व्यावहारिक पहलुओं को स्पष्ट रूप से देखना चाहिए।`,
        `अब आइए एक सरल उदाहरण की मदद से समझते हैं कि यह विषय वास्तविक जीवन में कैसे काम करता है।`,
        `अंत में, मैं आशा करता हूँ कि "${cleanTopic}" पर ये विचार आपके लिए उपयोगी और स्पष्ट रहे होंगे।`,
      ];
    }

    if (language === 'Hinglish') {
      return [
        `Hello everyone. Aaj main "${cleanTopic}" ke baare mein apne thoughts share karne ja raha hoon.`,
        `"${cleanTopic}" kaafi important topic hai kyunki ye humein naye perspectives samajhne mein help karta hai.`,
        `Sabse pehle iske main purpose aur background ko clearly samajhna zaroori hai.`,
        `Mere point of view se, "${cleanTopic}" ke practical aspects par focus karna sabse useful hota hai.`,
        `Ek simple example ki help se dekhte hain ki ye topic real life mein kaise apply hota hai.`,
        `Conclusion mein, main hope karta hoon ki "${cleanTopic}" par ye thoughts aapko clear aur helpful lage honge.`,
      ];
    }

    return [
      `Good morning everyone. Today, I would like to share my thoughts on "${cleanTopic}".`,
      `"${cleanTopic}" is a relevant topic because it encourages us to think more clearly and carefully.`,
      `To understand this subject well, let us begin by looking at its main purpose and background.`,
      `From my perspective, paying attention to the practical details makes this topic easier to explain.`,
      `Here is a simple example that shows how "${cleanTopic}" connects to everyday situations.`,
      `In conclusion, I hope these ideas about "${cleanTopic}" were clear, structured, and easy to follow.`,
    ];
  }

  const byTopic = PROMPTS[topicCategory] || PROMPTS['General Presentation'];
  return byTopic[language] || byTopic.English;
}

function orderSentencesByLevel(sentences, level) {
  if (level !== 'Easy' && level !== 'Hard') return sentences;

  return sentences
    .map((text, index) => ({ text, index, complexity: text.trim().length }))
    .sort((a, b) =>
      level === 'Easy'
        ? a.complexity - b.complexity || a.index - b.index
        : b.complexity - a.complexity || b.index - a.index
    )
    .map((entry) => entry.text);
}

export function getPracticeSentences(
  topicCategory,
  topicTitle,
  language = 'English',
  level = 'Medium'
) {
  return orderSentencesByLevel(
    getBaseSentences(topicCategory, topicTitle, language),
    level
  );
}
