/**
 * Recommendations in #recommendations. Quotes are the recommenders' own words, unchanged.
 * `photo` names a file in public/p/home/people/; without one the card shows the initials.
 */
export type Recommendation = { name: string; role: string; initials: string; photo?: string; quote: string };

export const recommendations: Recommendation[] = [
  { name: 'Zoya Ali', role: 'Web Developer at Nexus Orbits · worked with Adil on the same team', initials: 'ZA', photo: 'zoya',
    quote: 'Having been his partner on countless international projects, I have had a front row seat to his growth, and he consistently blows me away. It is truly rare to find a partner as dedicated and brilliant as Adil.' },
  { name: 'Salman Rabbani', role: 'Manager Systems / IT Admin · was senior to Adil', initials: 'SR',
    quote: 'Adil is a skilled web developer with strong expertise in AI, GIS, automation, and modern cloud technologies. His ability to build scalable, practical, and user-focused digital solutions makes him a valuable professional.' },
  { name: 'Fatima Malik', role: 'Team Leader, Data Analyst · was Adil’s mentor', initials: 'FM',
    quote: 'Adil consistently shows a high level of professionalism in his work and takes his responsibilities seriously. He is a quick learner and easily adapts to new technologies and tasks.' },
  { name: 'Amna Ghulam Ali', role: 'Managed Adil directly at AOS', initials: 'AA', photo: 'amna',
    quote: 'He consistently impressed me with his dedication, professionalism, he is a great team player and communicator.' },
  { name: 'Esha Riaz', role: 'Digital Marketer', initials: 'ER', photo: 'esha',
    quote: 'Collaborating with Adil was seamless. He builds high-performing sites that make digital marketing actually work. An exceptional developer.' },
  // Title as given on the original site; pending the owner's confirmation before launch.
  { name: 'Alice Austen', role: 'Design Lead at Linear', initials: 'AA', photo: 'alice',
    quote: 'I have been profoundly impressed by Adil’s remarkable aptitude for web development and problem-solving.' },
];
