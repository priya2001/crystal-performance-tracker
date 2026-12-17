import { Employee } from '@/types';

export const HARDCODED_USERS: Employee[] = [
  {
    id: 'mgr-01',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@crystalgroup.in',
    role: 'manager',
    department: 'Leadership',
    title: 'Engineering & People Manager',
  },
  {
    id: 'mgr-02',
    name: 'Meera Nair',
    email: 'meera.nair@crystalgroup.in',
    role: 'manager',
    department: 'Operations',
    title: 'Operations Lead',
  },
  {
    id: 'emp-01',
    name: 'Ananya Verma',
    email: 'ananya.verma@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'Frontend Engineer',
  },
  {
    id: 'emp-02',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'Backend Engineer',
  },
  {
    id: 'emp-03',
    name: 'Sneha Iyer',
    email: 'sneha.iyer@crystalgroup.in',
    role: 'employee',
    department: 'Product',
    title: 'Product Analyst',
  },
  {
    id: 'emp-04',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@crystalgroup.in',
    role: 'employee',
    department: 'Design',
    title: 'UI/UX Designer',
  },
  {
    id: 'emp-05',
    name: 'Pooja Deshmukh',
    email: 'pooja.deshmukh@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'QA Engineer',
  },
  {
    id: 'emp-06',
    name: 'Kabir Malhotra',
    email: 'kabir.malhotra@crystalgroup.in',
    role: 'employee',
    department: 'Sales',
    title: 'Account Executive',
  },
  {
    id: 'emp-07',
    name: 'Divya Menon',
    email: 'divya.menon@crystalgroup.in',
    role: 'employee',
    department: 'Operations',
    title: 'People Ops Associate',
  },
  {
    id: 'emp-08',
    name: 'Aditya Rao',
    email: 'aditya.rao@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'Full-Stack Developer',
  },
  {
    id: 'emp-09',
    name: 'Neha Kapoor',
    email: 'neha.kapoor@crystalgroup.in',
    role: 'employee',
    department: 'Design',
    title: 'Visual Designer',
  },
  {
    id: 'emp-10',
    name: 'Siddharth Jain',
    email: 'siddharth.jain@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'DevOps Engineer',
  },
  {
    id: 'emp-11',
    name: 'Riya Chatterjee',
    email: 'riya.chatterjee@crystalgroup.in',
    role: 'employee',
    department: 'Product',
    title: 'Associate PM',
  },
  {
    id: 'emp-12',
    name: 'Karan Bhatia',
    email: 'karan.bhatia@crystalgroup.in',
    role: 'employee',
    department: 'Sales',
    title: 'Business Development Rep',
  },
  {
    id: 'emp-13',
    name: 'Ishita Gupta',
    email: 'ishita.gupta@crystalgroup.in',
    role: 'employee',
    department: 'Operations',
    title: 'Customer Success Specialist',
  },
  {
    id: 'emp-14',
    name: 'Manav Sengupta',
    email: 'manav.sengupta@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'Mobile Developer',
  },
  {
    id: 'emp-15',
    name: 'Tanvi Agarwal',
    email: 'tanvi.agarwal@crystalgroup.in',
    role: 'employee',
    department: 'Product',
    title: 'Data Analyst',
  },
  {
    id: 'emp-16',
    name: 'Nikhil Tiwari',
    email: 'nikhil.tiwari@crystalgroup.in',
    role: 'employee',
    department: 'Operations',
    title: 'Support Specialist',
  },
  {
    id: 'emp-17',
    name: 'Shruti Bansal',
    email: 'shruti.bansal@crystalgroup.in',
    role: 'employee',
    department: 'Design',
    title: 'UX Researcher',
  },
  {
    id: 'emp-18',
    name: 'Arjun Reddy',
    email: 'arjun.reddy@crystalgroup.in',
    role: 'employee',
    department: 'Engineering',
    title: 'Backend Engineer',
  },
  {
    id: 'emp-19',
    name: 'Kavya Krishnan',
    email: 'kavya.krishnan@crystalgroup.in',
    role: 'employee',
    department: 'Sales',
    title: 'Growth Specialist',
  },
  {
    id: 'emp-20',
    name: 'Harshvardhan Singh',
    email: 'harsh.singh@crystalgroup.in',
    role: 'employee',
    department: 'Operations',
    title: 'Logistics Coordinator',
  },
];

export const MANAGERS = HARDCODED_USERS.filter((u) => u.role === 'manager');
export const EMPLOYEES = HARDCODED_USERS.filter((u) => u.role === 'employee');

export const AVAILABLE_MONTHS = [
  '2026-12',
  '2026-11',
  '2026-10',
  '2026-09',
];

export const SCORE_LABELS: Record<number, string> = {
  1: 'Needs Urgent Support',
  2: 'Below Expectations',
  3: 'Meets Expectations',
  4: 'Exceeds Expectations',
  5: 'Exceptional Impact',
};

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function computeAverage(outputQuality: number, attendance: number, teamwork: number): number {
  return Number(((outputQuality + attendance + teamwork) / 3).toFixed(2));
}

export function getScoreTone(score: number): {
  badge: string;
  text: string;
  bar: string;
} {
  if (score >= 4.2) {
    return {
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      text: 'text-emerald-700',
      bar: 'bg-emerald-500',
    };
  }
  if (score >= 3.2) {
    return {
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      text: 'text-indigo-700',
      bar: 'bg-indigo-500',
    };
  }
  return {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    text: 'text-amber-700',
    bar: 'bg-amber-500',
  };
}
