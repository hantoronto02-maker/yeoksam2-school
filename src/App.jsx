import { useState, useMemo } from "react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, PieChart, Pie, Legend } from "recharts";

/* ─────────────────── EXAM DATA ─────────────────── */
const EXAM_META = {
  title: "역삼중학교 2학년 영어 모의고사 3회",
  subtitle: "Lesson 1 ~ 2 통합 대비 (동아 이병민)",
  info: "선택형 27문항(84점) + 서답형 3문항(16점) = 100점",
  totalPoints: 100,
};

// Category mapping for analytics
const CATEGORY_MAP = {
  "대화 어색한 것": "의사소통",
  "대화 빈칸 완성": "의사소통",
  "대화 순서배열": "의사소통",
  "대화 내용 일치": "독해력",
  "영영풀이 매칭": "어휘",
  "파생어 변환": "어휘",
  "어법 판별": "어법",
  "어법상 올바른 문장 개수 세기": "어법",
  "빈칸 완성 (문법)": "어법",
  "밑줄 친 부분의 쓰임": "어법",
  "어법 판별 (수동태)": "어법(수동태)",
  "문장 전환 (능동↔수동)": "어법(수동태)",
  "수동태 전환": "어법(수동태)",
  "조건문 if 영작": "어법(조건문if)",
  "최상급 문장 완성": "어법(최상급)",
  "본문 내용 일치": "독해력",
  "본문 빈칸 완성": "독해력",
  "본문 내용 순서배열": "독해력",
  "본문 주제/요지": "독해력",
};

const PROBLEMS = [
  { number: 1, type: "대화 어색한 것", points: 3, instruction: "다음 대화 중 가장 어색한 것을 고르시오.", passage: "", choices: ["① A: Which sport do you like best?  B: I like basketball best.", "② A: Can you recommend a good book?  B: How about Into Space?", "③ A: Why don't we exercise together?  B: Yes, I do.", "④ A: What do you like about the movie?  B: The characters were so lovely.", "⑤ A: The weather is so nice today, isn't it?  B: Yes, it is."], answer: 3, explanation: "③ \"Why don't we ~?\"는 '~하는 게 어때?'라는 제안 표현이다. 이에 대한 응답으로 \"Yes, I do.\"는 일반 의문문에 대한 대답이므로 어색하다. \"Sure.\" 또는 \"Sounds good.\"이 적절하다." },
  { number: 2, type: "대화 빈칸 완성", points: 3, instruction: "다음 대화의 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.", passage: "A: I'm looking for a birthday gift for my friend. Can you recommend something nice?\nB: Sure. How about this phone case?\nA: Well, ________________________?\nB: It has a cute design. And you can put a special message on it.", choices: ["① How much is it", "② What do you like about it", "③ Where can I buy it", "④ When did you get it", "⑤ Who made it"], answer: 2, explanation: "대화 흐름상 phone case를 추천받은 후 장점을 묻고 있으므로 \"What do you like about it?\"이 적절하다. (1과 의사소통 기능: 만족하는 점 묻기)" },
  { number: 3, type: "대화 빈칸 완성", points: 3, instruction: "다음 대화의 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.", passage: "A: Heeju, why don't we join the Green Farm Club together?\nB: Sorry, but I'm not really interested in growing vegetables.\nA: Hmm, okay. Then which club do you like best?\nB: I like the Future Coders Club because ________________________.", choices: ["① I'm good with computers", "② I don't like coding", "③ I want to grow vegetables", "④ the farm is close to school", "⑤ I don't have a computer"], answer: 1, explanation: "\"I'm good with computers\"가 Future Coders Club을 좋아하는 이유로 적절하다. (1과 대화문 B 원문 그대로)" },
  { number: 4, type: "대화 순서배열", points: 3, instruction: "주어진 글 다음에 이어질 대화의 순서로 가장 적절한 것을 고르시오.", passage: "B: I want to have dinner with my friend Eunjin on her birthday. Can you recommend a good restaurant?", segments: { A: "B: Sounds perfect. Thank you.", B: "G: How about \"The Olive Tree\"? It's my favorite restaurant.", C: "B: What do you like about it?\nG: The place is pretty, and the spaghetti is delicious." }, choices: ["① (A) - (B) - (C)", "② (A) - (C) - (B)", "③ (B) - (A) - (C)", "④ (B) - (C) - (A)", "⑤ (C) - (B) - (A)"], answer: 4, explanation: "추천을 요청받았으므로 (B) 레스토랑 추천 → (C) 장점 질문+답변 → (A) 감사. (2과 대화문 A 기반)" },
  { number: 5, type: "대화 내용 일치", points: 3, instruction: "다음 대화의 내용과 일치하지 않는 것을 고르시오.", passage: "Hana: Look! Ms. Kwon posted the class calendar for this year.\nJake: Wow! She planned so many activities for us!\nHana: You're right. Which activity do you like best?\nJake: I like \"Manito\" best. It's a good way to get closer with new classmates. How about you?\nHana: My favorite activity is \"Funny Socks Day.\"\nJake: Cool. Why don't we wear matching socks on that day?\nHana: Sure. Let's wear cute animal socks.", choices: ["① Kwon 선생님이 학급 달력을 게시했다.", "② Jake가 가장 좋아하는 활동은 Manito이다.", "③ Hana가 가장 좋아하는 활동은 Funny Socks Day이다.", "④ Jake는 Funny Socks Day에 운동화를 신자고 제안했다.", "⑤ Hana는 귀여운 동물 양말을 신자고 말했다."], answer: 4, explanation: "Jake는 \"matching socks\"(어울리는 양말)를 신자고 제안했지, 운동화를 신자고 한 것이 아니다." },
  { number: 6, type: "대화 내용 일치", points: 3, instruction: "다음 대화의 내용과 일치하는 것을 고르시오.", passage: "Clerk: Hi, how can I help you?\nGiho: Hi, I'm looking for a birthday gift for my friend. Can you recommend something nice?\nClerk: Sure. How about this phone case? It's great.\nGiho: Well, what do you like about it?\nClerk: It has a cute design. And you can put a special message on it. Your friend will love it.\nGiho: That sounds great. How much is it?\nClerk: The case is $10. It's $2 more if you want a message.\nGiho: All right. I'll take one with a message.", choices: ["① Giho는 자기 자신을 위한 선물을 찾고 있다.", "② 점원은 책을 추천했다.", "③ 폰 케이스에는 특별한 메시지를 넣을 수 있다.", "④ 폰 케이스의 가격은 메시지 포함 $10이다.", "⑤ Giho는 메시지 없는 케이스를 샀다."], answer: 3, explanation: "점원이 \"you can put a special message on it\"이라고 했으므로 ③이 일치한다." },
  { number: 7, type: "영영풀이 매칭", points: 3, instruction: "다음 영영풀이에 해당하는 단어로 가장 적절한 것을 고르시오.", passage: "\"worried or frightened about something, and unable to relax\"", choices: ["① nervous", "② challenging", "③ puzzled", "④ personal", "⑤ meaningful"], answer: 1, explanation: "\"worried or frightened ... unable to relax\"는 nervous(긴장한, 불안한)에 해당한다. (1과 핵심 어휘)" },
  { number: 8, type: "영영풀이 매칭", points: 3, instruction: "다음 영영풀이에 해당하는 단어로 가장 적절한 것을 고르시오.", passage: "\"to achieve the correct or desired result\"", choices: ["① continue", "② recommend", "③ succeed", "④ respect", "⑤ improve"], answer: 3, explanation: "\"to achieve the correct or desired result\"는 succeed(성공하다)에 해당한다. (2과 핵심 어휘)" },
  { number: 9, type: "영영풀이 매칭", points: 3, instruction: "다음 빈칸에 들어갈 단어로 가장 적절한 것을 고르시오.", passage: "• I need a piece of __________ for my report.\n• \"a person's idea or thought about something\"", choices: ["① gesture", "② opinion", "③ reward", "④ trouble", "⑤ hobby"], answer: 2, explanation: "영영풀이 \"a person's idea or thought about something\"은 opinion(의견)이다. (1과 핵심 어휘)" },
  { number: 10, type: "파생어 변환", points: 3, instruction: "다음 빈칸에 주어진 단어의 알맞은 형태를 쓰시오.", passage: "• The movie was really __________ . Everyone loved it. (excite)\n• She is a __________ writer. Her books are popular. (success)", choices: ["① exciting / successful", "② excited / success", "③ exciting / succeed", "④ excited / successful", "⑤ excite / successive"], answer: 1, explanation: "분사형용사: 사물 주어 + -ing형(exciting), 사람 특성 + -ful형(successful). (1과·2과 어휘 파생어)" },
  { number: 11, type: "어법 판별", points: 3, instruction: "다음 밑줄 친 부분 중 어법상 틀린 것을 고르시오.", passage: "I want ①something sweet ②to eat after lunch. The chocolate cake ③baked by my mom is ④the most delicious dessert ⑤what I have ever had.", choices: ["① something sweet", "② to eat", "③ baked by my mom", "④ the most delicious dessert", "⑤ what I have ever had"], answer: 5, explanation: "선행사(dessert)가 있으므로 관계대명사 what이 아닌 that을 써야 한다. what은 선행사를 포함하는 관계대명사이다." },
  { number: 12, type: "어법 판별", points: 4, instruction: "다음 밑줄 친 부분 중 어법상 옳지 않은 것을 고르시오.", passage: "If it ①will rain tomorrow, we ②will stay inside. My brother ③is interested in ④making model planes. He thinks it is ⑤the most exciting hobby.", choices: ["① will rain", "② will stay", "③ is interested in", "④ making", "⑤ the most exciting"], answer: 1, explanation: "조건문 if절에서는 미래 의미여도 현재시제를 사용한다. \"If it rains tomorrow\"가 올바르다. (2과 핵심 문법: 조건문 if)" },
  { number: 13, type: "어법 판별", points: 3, instruction: "다음 밑줄 친 부분 중 어법상 옳은 것을 고르시오.", passage: "①Swim is good for your health. ②If she will come, I will tell her. ③The window was break by the boy. ④I need something to drink. ⑤She is the more beautiful girl in the class.", choices: ["① Swim → Swimming", "② will come → comes", "③ break → broken", "④ something to drink ✓", "⑤ more → most"], answer: 4, explanation: "④ \"something to drink\"는 to부정사의 형용사적 용법(-thing + to V)으로 어법상 옳다." },
  { number: 14, type: "어법상 올바른 문장 개수 세기", points: 4, instruction: "다음 중 어법상 올바른 문장의 개수를 고르시오.", passage: "ⓐ If you will heat ice, it melts.\nⓑ English is spoke by many people.\nⓒ She gave me something to read.\nⓓ He is the tallest boy in his class.\nⓔ The book was wrote by a famous author.", choices: ["① 1개", "② 2개", "③ 3개", "④ 4개", "⑤ 5개"], answer: 2, explanation: "올바른 문장: ⓒ(to부정사 형용사적 용법), ⓓ(최상급 the tallest). 틀린 문장: ⓐ(if절에 will 불가→heat), ⓑ(spoke→spoken), ⓔ(wrote→written). 정답: ② 2개" },
  { number: 15, type: "어법상 올바른 문장 개수 세기", points: 4, instruction: "다음 중 어법상 올바른 문장의 개수를 고르시오.", passage: "ⓐ The Eiffel Tower was designed by Gustave Eiffel.\nⓑ If you mix blue and yellow, you get green.\nⓒ I want something warm wearing.\nⓓ This is the most biggest building in town.\nⓔ The letter was sent by my grandmother.", choices: ["① 1개", "② 2개", "③ 3개", "④ 4개", "⑤ 5개"], answer: 3, explanation: "올바른 문장: ⓐ(수동태 was designed by), ⓑ(if 과학적 사실→현재시제), ⓔ(수동태 was sent by). 틀린 문장: ⓒ(wearing→to wear), ⓓ(most biggest→biggest). 정답: ③ 3개" },
  { number: 16, type: "빈칸 완성 (문법)", points: 3, instruction: "다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.", passage: "The Harry Potter series __________ by J.K. Rowling. It is one of the most popular book series in the world.", choices: ["① wrote", "② was written", "③ is writing", "④ writes", "⑤ has wrote"], answer: 2, explanation: "주어(The Harry Potter series)가 '쓰여진' 대상이므로 수동태 was written이 적절하다. (2과 핵심 문법: 수동태)" },
  { number: 17, type: "빈칸 완성 (문법)", points: 3, instruction: "다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.", passage: "If you __________ water to 100°C, it boils. This is a scientific fact.", choices: ["① will heat", "② heated", "③ heat", "④ are heating", "⑤ would heat"], answer: 3, explanation: "과학적 사실을 나타내는 조건문이므로 if절에 현재시제(heat)를 사용한다. (2과 핵심 문법: 조건문 if)" },
  { number: 18, type: "밑줄 친 부분의 쓰임", points: 3, instruction: "다음 밑줄 친 to부정사의 용법이 나머지 넷과 다른 것을 고르시오.", passage: "", choices: ["① I need something to eat.", "② She wants a chair to sit on.", "③ He has a plan to visit Seoul.", "④ I went to the library to study.", "⑤ There is nothing to worry about."], answer: 4, explanation: "④만 to부정사의 부사적 용법(목적: ~하기 위해)이고, 나머지는 모두 형용사적 용법(명사 수식)이다. (1과 핵심 문법: to부정사)" },
  { number: 19, type: "본문 내용 일치", points: 3, instruction: "다음 글의 내용과 일치하는 것을 고르시오.", passage: "Last year, I was very nervous on the first day of school. I didn't know anyone in my class. But our teacher, Ms. Kwon, had a great idea. She planned an activity called \"Manito.\" Each student picked a classmate's name from a box and became that person's secret friend for a week. I got Jake's name. I left small notes and snacks on his desk every day. At the end of the week, we revealed our Manitos. Jake was so surprised! After that, we became close friends.", choices: ["① 글쓴이는 새 학교 첫날 많은 친구가 있었다.", "② Kwon 선생님은 학생들에게 숙제를 내주었다.", "③ 마니토 활동은 한 달 동안 진행되었다.", "④ 글쓴이는 Jake의 마니토가 되었다.", "⑤ Jake는 마니토가 누구인지 처음부터 알았다."], answer: 4, explanation: "\"I got Jake's name\"에서 글쓴이가 Jake의 마니토가 되었음을 알 수 있다. (1과 본문)" },
  { number: 20, type: "본문 빈칸 완성", points: 3, instruction: "다음 글의 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.", passage: "What is important when you try something new? First, don't be afraid of __________. Everyone makes them. Second, keep trying. If you practice every day, you will get better.", choices: ["① rewards", "② hobbies", "③ mistakes", "④ gestures", "⑤ opinions"], answer: 3, explanation: "\"Everyone makes them\"과 \"don't be afraid\"의 문맥상 mistakes(실수)가 적절하다. (1과 본문 주제)" },
  { number: 21, type: "본문 내용 일치", points: 3, instruction: "다음 글의 내용과 일치하지 않는 것을 고르시오.", passage: "Thomas Edison is one of the greatest inventors in history. He invented the light bulb, the phonograph, and many other things. But did you know that he failed thousands of times before he succeeded? When a reporter asked him about his failures, Edison said, \"I have not failed. I've just found 10,000 ways that won't work.\" His story teaches us an important lesson: if you don't give up, you will succeed someday.", choices: ["① Edison은 역사상 가장 위대한 발명가 중 한 명이다.", "② Edison은 전구와 축음기를 발명했다.", "③ Edison은 한 번도 실패한 적이 없다.", "④ Edison은 10,000가지의 안 되는 방법을 찾았다고 말했다.", "⑤ 이 글은 포기하지 않으면 성공할 수 있다는 교훈을 준다."], answer: 3, explanation: "\"he failed thousands of times\"라고 했으므로 ③(한 번도 실패한 적이 없다)은 내용과 일치하지 않는다." },
  { number: 22, type: "본문 내용 순서배열", points: 3, instruction: "주어진 글 다음에 이어질 순서로 가장 적절한 것을 고르시오.", passage: "Eunjin wanted to make a special birthday cake for her friend.", segments: { A: "Her friend was so happy and said it was the best birthday gift ever.", B: "So she watched online videos and practiced making cakes. She failed many times, but she didn't give up.", C: "Finally, she succeeded in making a beautiful chocolate cake." }, choices: ["① (A)-(B)-(C)", "② (A)-(C)-(B)", "③ (B)-(A)-(C)", "④ (B)-(C)-(A)", "⑤ (C)-(A)-(B)"], answer: 4, explanation: "(B) 영상 보며 연습+실패 → (C) 드디어 성공 → (A) 친구 감동. (2과 본문 기반 스토리)" },
  { number: 23, type: "본문 내용 일치", points: 3, instruction: "다음 글의 Eunjin에 대한 설명으로 옳지 않은 것을 고르시오.", passage: "Eunjin loved writing stories. One day, she entered a story contest. She wrote about her grandmother's life in the countryside. Many people read her story and loved it. She won first prize! A famous publisher saw her story and said, \"Your writing is wonderful. I want to publish your story as a book.\" Eunjin was very happy. She called her grandmother and said, \"Grandma, your story will become a book!\"", choices: ["① Eunjin은 이야기 쓰기를 좋아한다.", "② Eunjin은 할머니의 시골 생활에 대해 썼다.", "③ Eunjin은 대회에서 2등을 했다.", "④ 출판사가 Eunjin의 글을 책으로 출판하고 싶어 했다.", "⑤ Eunjin은 할머니에게 전화했다."], answer: 3, explanation: "\"She won first prize!\"(1등)이므로 ③(2등)은 옳지 않다." },
  { number: 24, type: "본문 빈칸 완성", points: 3, instruction: "다음 글의 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.", passage: "Many people think that making mistakes is bad. But actually, mistakes help us __________. When we make a mistake, we learn what doesn't work. Then we can try a different way. Some of the greatest discoveries in history were made by accident!", choices: ["① forget everything", "② stop trying", "③ grow and learn", "④ feel nervous", "⑤ give up easily"], answer: 3, explanation: "\"mistakes help us __\"의 문맥상 grow and learn(성장하고 배우다)이 적절하다." },
  { number: 25, type: "본문 주제/요지", points: 3, instruction: "다음 글의 요지로 가장 적절한 것을 고르시오.", passage: "J.K. Rowling, the author of Harry Potter, was rejected by 12 publishers before her book was finally accepted. Walt Disney was fired from a newspaper because he \"lacked imagination.\" Michael Jordan was cut from his high school basketball team. What do these people have in common? They all failed before they succeeded. Their stories show us that failure is not the end — it is just a step on the way to success.", choices: ["① 유명한 사람들은 모두 행운아이다.", "② 실패는 성공으로 가는 과정의 일부이다.", "③ 학교 성적이 좋아야 성공할 수 있다.", "④ 책을 많이 읽으면 지식이 늘어난다.", "⑤ 운동을 열심히 하면 건강해진다."], answer: 2, explanation: "\"failure is not the end — it is just a step on the way to success\"에서 요지가 드러난다." },
  { number: 26, type: "어법 판별 (수동태)", points: 3, instruction: "다음 밑줄 친 부분 중 어법상 틀린 것을 고르시오.", passage: "The school festival ①was held last Friday. Many fun activities ②were planned by the students. A beautiful song ③was sang by the school choir. Delicious food ④was prepared by the parents. Everyone ⑤was excited about the event.", choices: ["① was held", "② were planned", "③ was sang", "④ was prepared", "⑤ was excited"], answer: 3, explanation: "sing의 과거분사는 sang이 아니라 sung이다. \"was sung by the school choir\"가 올바르다. (수동태: be + p.p.)" },
  { number: 27, type: "문장 전환 (능동↔수동)", points: 3, instruction: "다음 두 문장이 같은 의미가 되도록 빈칸에 들어갈 말로 알맞은 것을 고르시오.", passage: "People around the world love this movie.\n= This movie __________ by people around the world.", choices: ["① loves", "② is loved", "③ was loving", "④ loved", "⑤ is loving"], answer: 2, explanation: "능동태 → 수동태 전환: 주어(People)의 행위를 받는 대상(This movie)이 주어가 되어 \"is loved by\"가 된다." },
  { number: "서1", type: "수동태 전환", points: 5, instruction: "다음 능동태 문장을 수동태로 바꾸어 쓰시오.\n\n(1) King Sejong created Hangeul.\n→ Hangeul ___________________________________.\n\n(2) My sister made the cake.\n→ The cake ___________________________________.", passage: "", choices: [], answer: "(1) Hangeul was created by King Sejong. (2) The cake was made by my sister.", explanation: "(1) created → was created by (2) made → was made by. 수동태: 주어 + be + p.p. + by + 행위자", subjective: true, subParts: [{ label: "(1) Hangeul", hint: "was ___ by King Sejong", keywords: ["was created by King Sejong", "was created by king sejong"] }, { label: "(2) The cake", hint: "was ___ by my sister", keywords: ["was made by my sister"] }] },
  { number: "서2", type: "조건문 if 영작", points: 5, instruction: "다음 우리말을 조건문 if를 사용하여 영작하시오.\n\n「만약 네가 열심히 공부한다면, 너는 시험에 합격할 것이다.」\n\n→ _____________________________________________.\n\n* 조건: study hard / pass the test", passage: "", choices: [], answer: "If you study hard, you will pass the test.", explanation: "if절: 현재시제(study), 주절: will + 동사원형(will pass). 조건문 if의 기본 구조.", subjective: true, subParts: [{ label: "영작", hint: "If you study hard, ...", keywords: ["if you study hard", "you will pass the test", "if you study hard, you will pass the test", "if you study hard you will pass the test"] }] },
  { number: "서3", type: "최상급 문장 완성", points: 6, instruction: "다음 표를 보고 최상급을 사용하여 문장을 완성하시오.\n\n| 이름 | 키 |\n|------|------|\n| Tom | 160 cm |\n| Jerry | 175 cm |\n| Mike | 170 cm |\n\n(1) Jerry is __________ of the three.\n(2) Tom is __________ of the three.\n\n* 스펠링 오류 = 1개당 -1점 / 어순 오류 = 해당 문항 0점", passage: "", choices: [], answer: "(1) the tallest (2) the shortest", explanation: "Jerry가 175cm로 가장 키가 크고, Tom이 160cm로 가장 키가 작다. 최상급: the + -est", subjective: true, subParts: [{ label: "(1) Jerry is ___ of the three.", hint: "the + 최상급", keywords: ["the tallest"] }, { label: "(2) Tom is ___ of the three.", hint: "the + 최상급", keywords: ["the shortest"] }] },
];

/* ─────────────────── GRADING LOGIC ─────────────────── */
function gradeExam(answers) {
  const results = [];
  let totalScore = 0;
  let totalPossible = 0;

  for (const prob of PROBLEMS) {
    const num = String(prob.number);
    totalPossible += prob.points;
    const res = { number: num, type: prob.type, points: prob.points, maxPoints: prob.points, correct: false, category: CATEGORY_MAP[prob.type] || "기타" };

    if (prob.subjective) {
      let earned = 0;
      const parts = prob.subParts || [];
      const partResults = [];
      for (let i = 0; i < parts.length; i++) {
        const userAns = (answers[`${num}_${i}`] || "").trim().toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "");
        const matched = parts[i].keywords.some(k => userAns.includes(k.toLowerCase()));
        const partPts = i === parts.length - 1 ? prob.points - Math.floor(prob.points / parts.length) * (parts.length - 1) : Math.floor(prob.points / parts.length);
        partResults.push({ label: parts[i].label, userAnswer: answers[`${num}_${i}`] || "", correct: matched, points: matched ? partPts : 0, maxPoints: partPts });
        if (matched) earned += partPts;
      }
      res.earnedPoints = earned;
      res.correct = earned === prob.points;
      res.partResults = partResults;
      totalScore += earned;
    } else {
      const userAns = parseInt(answers[num]);
      res.userAnswer = userAns;
      res.correct = userAns === prob.answer;
      res.earnedPoints = res.correct ? prob.points : 0;
      totalScore += res.earnedPoints;
    }
    results.push(res);
  }

  return { results, totalScore, totalPossible, percentage: Math.round((totalScore / totalPossible) * 100) };
}

/* ─────────────────── ANALYTICS ─────────────────── */
function buildAnalytics(gradeResult) {
  const { results, totalScore } = gradeResult;
  // Category analysis
  const cats = {};
  for (const r of results) {
    const cat = r.category;
    if (!cats[cat]) cats[cat] = { earned: 0, max: 0, correct: 0, total: 0 };
    cats[cat].earned += r.earnedPoints;
    cats[cat].max += r.maxPoints;
    cats[cat].correct += r.correct ? 1 : 0;
    cats[cat].total += 1;
  }

  const radarData = Object.entries(cats).map(([name, d]) => ({
    category: name, score: d.max > 0 ? Math.round((d.earned / d.max) * 100) : 0, fullMark: 100,
  }));

  const barData = Object.entries(cats).map(([name, d]) => ({
    category: name, 득점: d.earned, 만점: d.max, 정답률: d.max > 0 ? Math.round((d.earned / d.max) * 100) : 0,
  }));

  // Weak areas
  const weakAreas = Object.entries(cats)
    .filter(([, d]) => d.max > 0 && (d.earned / d.max) < 0.7)
    .sort((a, b) => (a[1].earned / a[1].max) - (b[1].earned / b[1].max))
    .map(([name, d]) => ({ name, rate: Math.round((d.earned / d.max) * 100), earned: d.earned, max: d.max }));

  // Estimated real exam score: 모의고사는 실제 시험보다 약간 쉬우므로 보정
  const raw = totalScore >= 90 ? totalScore - 3 : totalScore >= 70 ? totalScore - 5 : totalScore >= 50 ? totalScore - 7 : totalScore - 8;
  const estimatedScore = Math.max(0, Math.min(100, raw));

  // Grade band
  let grade = "A+";
  if (totalScore >= 90) grade = "A+";
  else if (totalScore >= 80) grade = "A";
  else if (totalScore >= 70) grade = "B+";
  else if (totalScore >= 60) grade = "B";
  else if (totalScore >= 50) grade = "C";
  else grade = "D";

  return { radarData, barData, weakAreas, estimatedScore, grade, cats };
}

/* ─────────────────── COMPONENTS ─────────────────── */
const COLORS = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#818cf8", "#4f46e5", "#7c3aed", "#5b21b6"];

// Landing page
function LandingPage({ onStart }) {
  const [name, setName] = useState("");
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <div className="text-4xl mb-3">📝</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">{EXAM_META.title}</h1>
          <p className="text-sm text-gray-500">{EXAM_META.subtitle}</p>
          <p className="text-xs text-gray-400 mt-1">{EXAM_META.info}</p>
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-2 text-left">이름을 입력하세요</label>
          <input
            type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="홍길동"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-400 focus:outline-none text-lg"
            onKeyDown={e => e.key === "Enter" && name.trim() && onStart(name.trim())}
          />
        </div>
        <button
          onClick={() => name.trim() && onStart(name.trim())}
          disabled={!name.trim()}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold text-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          시험 시작하기
        </button>
        <p className="text-xs text-gray-400 mt-4">SK 선경어학원 · 한주연 강사</p>
      </div>
    </div>
  );
}

// Single question component
function QuestionCard({ problem, index, answer, onAnswer, showNumber }) {
  const isSubjective = problem.subjective;
  const num = String(problem.number);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-4">
      <div className="flex items-start gap-3 mb-3">
        <span className="bg-indigo-100 text-indigo-700 text-sm font-bold px-2.5 py-1 rounded-lg whitespace-nowrap">
          {num.startsWith("서") ? `서술형 ${num.slice(1)}` : `${num}번`}
        </span>
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-lg">{problem.points}점</span>
      </div>

      <p className="text-sm text-gray-700 font-medium mb-3 whitespace-pre-line">{problem.instruction}</p>

      {problem.passage && (
        <div className="bg-gray-50 rounded-lg p-4 mb-3 text-sm text-gray-700 whitespace-pre-line border-l-3 border-indigo-300" style={{ borderLeftWidth: "3px" }}>
          {problem.passage}
        </div>
      )}

      {problem.segments && (
        <div className="bg-blue-50 rounded-lg p-3 mb-3 text-sm space-y-1">
          {Object.entries(problem.segments).map(([k, v]) => (
            <p key={k}><span className="font-bold text-blue-700">({k})</span> {v}</p>
          ))}
        </div>
      )}

      {!isSubjective && problem.choices.length > 0 && (
        <div className="space-y-2">
          {problem.choices.map((ch, ci) => {
            const choiceNum = ci + 1;
            const selected = parseInt(answer) === choiceNum;
            return (
              <button key={ci} onClick={() => onAnswer(num, String(choiceNum))}
                className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all text-sm ${
                  selected ? "border-indigo-500 bg-indigo-50 text-indigo-800 font-medium" : "border-gray-200 hover:border-gray-300 text-gray-700"
                }`}>
                {ch}
              </button>
            );
          })}
        </div>
      )}

      {isSubjective && problem.subParts && (
        <div className="space-y-3 mt-2">
          {problem.subParts.map((part, pi) => (
            <div key={pi}>
              <label className="block text-sm font-medium text-gray-600 mb-1">{part.label}</label>
              <input
                type="text" value={answer?.[`${num}_${pi}`] || ""}
                onChange={e => onAnswer(`${num}_${pi}`, e.target.value)}
                placeholder={part.hint}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:border-indigo-400 focus:outline-none text-sm"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Exam page
function ExamPage({ studentName, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);

  const handleAnswer = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const answeredCount = useMemo(() => {
    const objAnswered = PROBLEMS.filter(p => !p.subjective && answers[String(p.number)]).length;
    const subjAnswered = PROBLEMS.filter(p => p.subjective).filter(p => {
      return p.subParts.every((_, i) => answers[`${p.number}_${i}`]?.trim());
    }).length;
    return objAnswered + subjAnswered;
  }, [answers]);

  const totalQ = PROBLEMS.length;
  const progress = Math.round((answeredCount / totalQ) * 100);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-white shadow-sm border-b">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">{studentName}</p>
            <p className="text-xs text-gray-500">{answeredCount}/{totalQ}문항 완료</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <button onClick={() => setShowConfirm(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
              제출하기
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-4 p-3 bg-indigo-50 rounded-lg text-center">
          <p className="text-sm text-indigo-700 font-medium">{EXAM_META.title}</p>
          <p className="text-xs text-indigo-500">{EXAM_META.info}</p>
        </div>

        {/* Objective */}
        <h2 className="text-lg font-bold text-gray-800 mb-3 mt-6">【선택형】 27문항 (84점)</h2>
        {PROBLEMS.filter(p => !p.subjective).map((p, i) => (
          <QuestionCard key={p.number} problem={p} index={i} answer={answers[String(p.number)]} onAnswer={handleAnswer} />
        ))}

        {/* Subjective */}
        <h2 className="text-lg font-bold text-gray-800 mb-3 mt-8">【서답형】 3문항 (16점)</h2>
        {PROBLEMS.filter(p => p.subjective).map((p, i) => (
          <QuestionCard key={p.number} problem={p} index={i} answer={answers} onAnswer={handleAnswer} />
        ))}

        <div className="mt-8 text-center pb-8">
          <button onClick={() => setShowConfirm(true)}
            className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-lg hover:bg-indigo-700">
            답안 제출하기
          </button>
        </div>
      </div>

      {/* Confirm modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
            <div className="text-3xl mb-3">🔔</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">답안을 제출하시겠습니까?</h3>
            <p className="text-sm text-gray-500 mb-1">{answeredCount}/{totalQ}문항 답변 완료</p>
            {answeredCount < totalQ && (
              <p className="text-sm text-red-500 mb-4">⚠️ {totalQ - answeredCount}문항이 아직 비어있습니다.</p>
            )}
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 border-2 border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50">
                돌아가기
              </button>
              <button onClick={() => onSubmit(answers)}
                className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700">
                제출
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Result detail for one question
function QuestionResult({ result, problem }) {
  const isCorrect = result.correct;
  const isSubjective = problem.subjective;

  return (
    <div className={`rounded-xl border-2 p-4 mb-3 ${isCorrect ? "border-green-200 bg-green-50" : result.earnedPoints > 0 ? "border-yellow-200 bg-yellow-50" : "border-red-200 bg-red-50"}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{isCorrect ? "✅" : result.earnedPoints > 0 ? "🔶" : "❌"}</span>
          <span className="font-bold text-sm text-gray-700">
            {String(result.number).startsWith("서") ? `서술형 ${result.number.slice(1)}` : `${result.number}번`}
          </span>
          <span className="text-xs text-gray-500">{result.type}</span>
        </div>
        <span className={`text-sm font-bold ${isCorrect ? "text-green-600" : result.earnedPoints > 0 ? "text-yellow-600" : "text-red-600"}`}>
          {result.earnedPoints}/{result.maxPoints}점
        </span>
      </div>

      {!isSubjective && (
        <div className="text-sm text-gray-600">
          <span>내 답: <strong className={result.correct ? "text-green-700" : "text-red-700"}>
            {result.userAnswer ? `${result.userAnswer}번` : "미응답"}
          </strong></span>
          {!result.correct && <span className="ml-3">정답: <strong className="text-green-700">{problem.answer}번</strong></span>}
        </div>
      )}

      {isSubjective && result.partResults && (
        <div className="space-y-1 text-sm">
          {result.partResults.map((pr, i) => (
            <div key={i} className="flex items-center gap-2">
              <span>{pr.correct ? "✓" : "✗"}</span>
              <span className="text-gray-600">{pr.label}:</span>
              <span className={pr.correct ? "text-green-700" : "text-red-700"}>{pr.userAnswer || "(미입력)"}</span>
              {!pr.correct && <span className="text-green-600 text-xs">→ {problem.subParts[i].keywords[0]}</span>}
            </div>
          ))}
        </div>
      )}

      {!isCorrect && (
        <div className="mt-2 p-2 bg-white bg-opacity-60 rounded-lg text-xs text-gray-600 whitespace-pre-line">
          💡 {problem.explanation}
        </div>
      )}
    </div>
  );
}

// Report page
function ReportPage({ studentName, gradeResult, onRetry }) {
  const analytics = useMemo(() => buildAnalytics(gradeResult), [gradeResult]);
  const { totalScore, totalPossible, percentage, results } = gradeResult;
  const [showAll, setShowAll] = useState(false);
  const wrongResults = results.filter(r => !r.correct);

  const scoreColor = percentage >= 80 ? "text-green-600" : percentage >= 60 ? "text-yellow-600" : "text-red-600";
  const gradeColor = analytics.grade.startsWith("A") ? "bg-green-500" : analytics.grade.startsWith("B") ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-6">
          <p className="text-xs text-gray-400 mb-1">SK 선경어학원 · 한주연 강사</p>
          <h1 className="text-xl font-bold text-gray-800">📊 성취 리포트</h1>
          <p className="text-sm text-gray-500">{studentName} · {EXAM_META.title}</p>
        </div>

        {/* Score card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 text-center">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div>
              <p className={`text-5xl font-black ${scoreColor}`}>{totalScore}</p>
              <p className="text-sm text-gray-400">/ {totalPossible}점</p>
            </div>
            <div className={`${gradeColor} text-white text-2xl font-black w-14 h-14 rounded-full flex items-center justify-center`}>
              {analytics.grade}
            </div>
          </div>
          <div className="flex justify-center gap-6 text-sm text-gray-500">
            <span>정답률 <strong className={scoreColor}>{percentage}%</strong></span>
            <span>정답 <strong>{results.filter(r => r.correct).length}</strong>/{results.length}문항</span>
            <span>예상점수 <strong className="text-indigo-600">~{analytics.estimatedScore}점</strong></span>
          </div>
        </div>

        {/* Radar chart */}
        <div className="bg-white rounded-2xl shadow-lg p-5 mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-3">🎯 영역별 성취도</h2>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <RadarChart data={analytics.radarData} outerRadius="70%">
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: "#6b7280" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="점수" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar chart */}
        <div className="bg-white rounded-2xl shadow-lg p-5 mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-3">📊 영역별 득점 분석</h2>
          <div style={{ width: "100%", height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={analytics.barData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis type="number" domain={[0, "dataMax"]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={80} />
                <Tooltip formatter={(v, name) => [`${v}${name === "정답률" ? "%" : "점"}`, name]} />
                <Bar dataKey="만점" fill="#e5e7eb" radius={[0, 4, 4, 0]} />
                <Bar dataKey="득점" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weak areas */}
        {analytics.weakAreas.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-5 mb-6">
            <h2 className="text-base font-bold text-gray-800 mb-3">⚠️ 취약 영역 (70% 미만)</h2>
            <div className="space-y-3">
              {analytics.weakAreas.map(area => (
                <div key={area.name} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">{area.name}</span>
                      <span className="text-sm text-red-600 font-bold">{area.rate}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div className="h-full bg-red-400 rounded-full" style={{ width: `${area.rate}%` }} />
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{area.earned}/{area.max}점</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-indigo-50 rounded-lg">
              <p className="text-xs text-indigo-700 font-medium">💡 학습 가이드</p>
              <ul className="text-xs text-indigo-600 mt-1 space-y-1">
                {analytics.weakAreas.map(area => (
                  <li key={area.name}>• <strong>{area.name}</strong>: {
                    area.name.includes("수동태") ? "be + p.p. + by 구조를 복습하세요. 특히 불규칙 과거분사(spoken, written, sung 등)를 암기하세요." :
                    area.name.includes("조건문") ? "if절에는 현재시제, 주절에는 will + 동사원형 패턴을 반복 연습하세요." :
                    area.name.includes("최상급") ? "the + 최상급(-est / most + 형용사) + in/of 구조를 정리하세요." :
                    area.name.includes("어법") ? "to부정사, 수동태, 조건문 if의 핵심 규칙을 정리하고 예문을 많이 연습하세요." :
                    area.name.includes("어휘") ? "교과서 1~2과 핵심 어휘의 영영풀이와 파생어를 다시 암기하세요." :
                    area.name.includes("의사소통") ? "제안(Why don't we~?), 선호(Which ~ best?), 추천(Can you recommend?) 표현을 복습하세요." :
                    area.name.includes("독해") ? "본문 내용을 다시 읽고 핵심 내용을 정리하세요. 선택지와 본문을 하나씩 대조하는 습관을 기르세요." :
                    "해당 유형의 문제를 추가로 풀어보세요."
                  }</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Estimated score */}
        <div className="bg-white rounded-2xl shadow-lg p-5 mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-3">🏫 실제 시험 예상 점수</h2>
          <div className="text-center">
            <div className="inline-flex items-baseline gap-1">
              <span className="text-4xl font-black text-indigo-600">~{analytics.estimatedScore}</span>
              <span className="text-lg text-gray-400">점</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">모의고사 점수({totalScore}점) 기반 추정치입니다. 실제 시험은 난이도와 컨디션에 따라 달라질 수 있습니다.</p>
            <div className="mt-3 flex justify-center gap-2">
              {[
                { min: 90, max: 100, range: "90+", label: "A+ 예상", cls: "bg-green-100 text-green-700" },
                { min: 80, max: 89, range: "80~89", label: "A 예상", cls: "bg-blue-100 text-blue-700" },
                { min: 70, max: 79, range: "70~79", label: "B+ 예상", cls: "bg-yellow-100 text-yellow-700" },
                { min: 60, max: 69, range: "60~69", label: "B 예상", cls: "bg-orange-100 text-orange-700" },
                { min: 0, max: 59, range: "~59", label: "분발 필요", cls: "bg-red-100 text-red-700" },
              ].map(b => (
                <span key={b.range} className={`text-xs px-2 py-1 rounded-lg ${b.cls} ${analytics.estimatedScore >= b.min && analytics.estimatedScore <= b.max ? "ring-2 ring-offset-1 ring-indigo-400 font-bold" : "opacity-50"}`}>
                  {b.range}: {b.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Wrong answers detail */}
        <div className="bg-white rounded-2xl shadow-lg p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800">
              {showAll ? "📋 전체 문항 분석" : `❌ 오답 분석 (${wrongResults.length}문항)`}
            </h2>
            <button onClick={() => setShowAll(!showAll)} className="text-xs text-indigo-600 font-medium">
              {showAll ? "오답만 보기" : "전체 보기"}
            </button>
          </div>
          {(showAll ? results : wrongResults).map(r => {
            const prob = PROBLEMS.find(p => String(p.number) === r.number);
            return <QuestionResult key={r.number} result={r} problem={prob} />;
          })}
          {wrongResults.length === 0 && !showAll && (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🎉</p>
              <p className="text-lg font-bold text-green-600">만점! 완벽합니다!</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pb-8">
          <button onClick={onRetry}
            className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">
            다시 풀기
          </button>
          <button onClick={() => window.print()}
            className="flex-1 py-3 border-2 border-indigo-300 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50">
            리포트 인쇄
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── APP ROOT ─────────────────── */
export default function App() {
  const [phase, setPhase] = useState("landing"); // landing | exam | report
  const [studentName, setStudentName] = useState("");
  const [gradeResult, setGradeResult] = useState(null);

  const handleStart = (name) => {
    setStudentName(name);
    setPhase("exam");
    window.scrollTo(0, 0);
  };

  const handleSubmit = (answers) => {
    const result = gradeExam(answers);
    setGradeResult(result);
    setPhase("report");
    window.scrollTo(0, 0);
  };

  const handleRetry = () => {
    setGradeResult(null);
    setPhase("exam");
    window.scrollTo(0, 0);
  };

  if (phase === "landing") return <LandingPage onStart={handleStart} />;
  if (phase === "exam") return <ExamPage studentName={studentName} onSubmit={handleSubmit} />;
  if (phase === "report") return <ReportPage studentName={studentName} gradeResult={gradeResult} onRetry={handleRetry} />;
  return null;
}
