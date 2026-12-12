import { asset } from '@/lib/asset';
/**
 * Every badge, grouped by issuer: the #proof badge wall and the LeetCode panel in #activity.
 * Files live in public/p/home/badges/. Raster badges render through next/image, SVG badges as plain <img>.
 */
export type Badge = { file: string; title: string };
export type BadgeGroup = { group: string; badges: Badge[] };

export const BADGE_DIR = asset('/p/home/badges/');

const leetcode: Badge[] = [
  { file: 'top-sql-50-leetcode.webp', title: 'Top SQL 50' },
  { file: 'algorithm-deconstructor-badge-leetcode.webp', title: 'Algorithm Deconstructor' },
  { file: 'architecture-builder-badge-leetcode.webp', title: 'Architecture Builder' },
  { file: 'data-navigator-badge-leetcode.webp', title: 'Data Navigator' },
  { file: 'mathematical-insight-badge-leetcode.webp', title: 'Mathematical Insight' },
  { file: 'introduction-to-pandas-badge-leetcode.webp', title: 'Introduction to Pandas' },
  { file: '100-days-badge-leetcode-2026.webp', title: '100 Days 2026' },
  { file: '100-days-badge-leetcode-2025.webp', title: '100 Days 2025' },
  { file: '50-days-badge-leetcode-2026.webp', title: '50 Days 2026' },
  { file: '50-days-badge-leetcode-2025.webp', title: '50 Days 2025' },
];

export const leetcodeBadges = leetcode;

export const badgeGroups: BadgeGroup[] = [
  { group: 'GitHub', badges: [
    { file: 'github-admin-badge.webp', title: 'GitHub Admin' },
    { file: 'github-actions-badge.webp', title: 'GitHub Actions' },
    { file: 'github-advance-securtiy-badge.webp', title: 'GitHub Advanced Security' },
    { file: 'github-agentic-ai-developer.svg', title: 'GitHub Agentic AI Developer' },
    { file: 'pull-shark-gold-badge-leetcode.webp', title: 'Pull Shark, gold' },
    { file: 'pair-extraordinary-gold-github-badge.webp', title: 'Pair Extraordinaire, gold' },
    { file: 'galaxy-brain-badge-github-silver.webp', title: 'Galaxy Brain, silver' },
  ] },
  { group: 'LeetCode', badges: leetcode },
  { group: 'Microsoft and AWS', badges: [
    { file: 'aws-certified-generative-ai-developer.webp', title: 'AWS Generative AI Developer' },
    { file: 'manage-and-review-models-in-azure-machine-learning.svg', title: 'Azure Machine Learning models' },
    { file: 'implement-a-lakehouse-with-microsoft-fabric.webp', title: 'Lakehouse with Microsoft Fabric' },
    { file: 'microsoft-azure-data-core-data-concepts.svg', title: 'Azure core data concepts' },
    { file: 'azure-virtual-machines-badge.svg', title: 'Azure Virtual Machines' },
    { file: 'deploy-and-manage-azure-compute-resources-badge.svg', title: 'Azure compute resources' },
    { file: 'protect-your-virtual-machines-by-using-azure-backup-badge.svg', title: 'Azure Backup' },
    { file: 'storage-security-configure-badge.svg', title: 'Azure storage security' },
    { file: 'manage-microsoft-entra-identity-protection.svg', title: 'Entra Identity Protection' },
    { file: 'mitigate-threats-using-microsoft-365-defender.svg', title: 'Microsoft 365 Defender' },
    { file: 'md-102-explore-endpoint-management.webp', title: 'MD-102 endpoint management' },
    { file: 'use-dax-time-intelligence-functions-in-semantic-models.svg', title: 'DAX time intelligence' },
  ] },
  { group: 'Google', badges: [
    { file: 'google-generative-ai-leader.webp', title: 'Google Generative AI Leader' },
    { file: 'google-cloud-innovator.svg', title: 'Google Cloud Innovator' },
    { file: 'google-developer-program-premium-tier.webp', title: 'Google Developer Program, premium' },
    { file: 'google-cloud-nvidia-community-member.webp', title: 'Google Cloud and NVIDIA community' },
    { file: 'gemini-cli-user-badge.webp', title: 'Gemini CLI user' },
    { file: 'firebase-studio-developer-community.webp', title: 'Firebase Studio community' },
    { file: 'android-studio-user.webp', title: 'Android Studio user' },
    { file: 'dom-detective.svg', title: 'DOM Detective' },
  ] },
];

export const badgeCount = badgeGroups.reduce((a, g) => a + g.badges.length, 0);
