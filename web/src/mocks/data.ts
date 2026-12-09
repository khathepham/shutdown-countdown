/**
 * SAMPLE DATA for building the UI before the API server exists.
 *
 * Typed against src/api/types.ts, so if the contract changes, `npm run type-check`
 * points at every fixture that no longer matches.
 *
 * Where the figures come from:
 * - Subcommittee stages, votes and House toplines follow the Committee for a
 *   Responsible Federal Budget's "Appropriations Watch: FY 2027" page as of Sep 3, 2026.
 *   They are a snapshot for layout, not a source of truth.
 * - The continuing resolution (H.R. 6500, through Dec 11, 2026) follows the same page.
 * - Bill numbers 9001–9012 are placeholders.
 * - All department and account dollar amounts are invented.
 */
import type {
  Bill,
  ChangeList,
  Department,
  DepartmentList,
  FySummary,
  Meta,
  SubcommitteeSummary,
} from '@/api/types'

const B = 1_000_000_000
const M = 1_000_000

export const meta: Meta = {
  last_updated: '2026-12-09T04:00:00Z',
  current_fy: 2027,
  fiscal_years: [2026, 2027],
}

function houseBill(number: number) {
  return [{ congress: 119, type: 'hr', number, chamber: 'house' as const }]
}

const subcommittees: SubcommitteeSummary[] = [
  {
    slug: 'agriculture',
    name: 'Agriculture, Rural Development, FDA',
    furthest_stage: 'house_passed',
    stages: {
      house_subcommittee: { date: '2026-04-23' },
      house_committee: { date: '2026-04-29', detail: '35-25' },
      house_passed: { date: '2026-06-04', detail: '213-210' },
    },
    toplines: { house_committee: 26.3 * B, house_passed: 26.3 * B },
    bills: houseBill(9001),
  },
  {
    slug: 'cjs',
    name: 'Commerce, Justice, Science',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-04-30' },
      house_committee: { date: '2026-05-13', detail: '32-28' },
    },
    toplines: { house_committee: 77.3 * B },
    bills: houseBill(9002),
  },
  {
    slug: 'defense',
    name: 'Defense',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-06-11' },
      house_committee: { date: '2026-06-24', detail: '34-27' },
    },
    toplines: { request: 1154 * B },
    bills: houseBill(9003),
  },
  {
    slug: 'energy-water',
    name: 'Energy and Water Development',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-05-15' },
      house_committee: { date: '2026-05-20', detail: '34-25' },
    },
    toplines: { house_committee: 58.5 * B },
    bills: houseBill(9004),
  },
  {
    slug: 'fsgg',
    name: 'Financial Services and General Government',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-04-17' },
      house_committee: { date: '2026-04-22', detail: '34-28' },
    },
    toplines: { house_committee: 25.3 * B },
    bills: houseBill(9005),
  },
  {
    slug: 'homeland-security',
    name: 'Homeland Security',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-06-05' },
      house_committee: { date: '2026-06-11', detail: '34-27' },
    },
    toplines: {},
    bills: houseBill(9006),
  },
  {
    slug: 'interior',
    name: 'Interior, Environment',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-05-21' },
      house_committee: { date: '2026-06-03', detail: '35-27' },
    },
    toplines: {},
    bills: houseBill(9007),
  },
  {
    slug: 'labor-hhs',
    name: 'Labor, Health and Human Services, Education',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-06-05' },
      house_committee: { date: '2026-06-09', detail: '34-28' },
    },
    toplines: {},
    bills: houseBill(9008),
  },
  {
    slug: 'legislative-branch',
    name: 'Legislative Branch',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-04-30' },
      house_committee: { date: '2026-05-20', detail: '34-28' },
    },
    toplines: { house_committee: 7.3 * B },
    bills: houseBill(9009),
  },
  {
    slug: 'milcon-va',
    name: 'Military Construction, Veterans Affairs',
    furthest_stage: 'house_passed',
    stages: {
      house_subcommittee: { date: '2026-04-17' },
      house_committee: { date: '2026-04-21', detail: '58-0' },
      house_passed: { date: '2026-05-15', detail: '400-15' },
    },
    toplines: { house_committee: 157.0 * B, house_passed: 157.0 * B },
    bills: houseBill(9010),
  },
  {
    slug: 'national-security-state',
    name: 'National Security, Department of State',
    furthest_stage: 'house_passed',
    stages: {
      house_subcommittee: { date: '2026-04-23' },
      house_committee: { date: '2026-04-28', detail: '35-27' },
      house_passed: { date: '2026-07-15', detail: '217-209' },
    },
    toplines: { house_committee: 47.3 * B, house_passed: 47.3 * B },
    bills: houseBill(9011),
  },
  {
    slug: 'thud',
    name: 'Transportation, Housing and Urban Development',
    furthest_stage: 'house_committee',
    stages: {
      house_subcommittee: { date: '2026-05-21' },
      house_committee: { date: '2026-06-03', detail: '34-27' },
    },
    toplines: {},
    bills: houseBill(9012),
  },
]

export const summaries: Record<number, FySummary> = {
  2027: {
    fy: 2027,
    cr: { active: true, through: '2026-12-11', law: 'P.L. 119-103' },
    subcommittees,
  },
}

export const departmentLists: Record<number, DepartmentList> = {
  2027: {
    fy: 2027,
    departments: [
      {
        slug: 'agriculture',
        name: 'Department of Agriculture',
        totals: { request: 27.9 * B, house_committee: 29.1 * B, house_passed: 29.1 * B },
      },
      {
        slug: 'defense',
        name: 'Department of Defense',
        totals: { request: 1154 * B, house_committee: 1121 * B },
      },
      {
        slug: 'homeland-security',
        name: 'Department of Homeland Security',
        totals: { request: 64.8 * B, house_committee: 66.2 * B },
      },
      {
        slug: 'interior',
        name: 'Department of the Interior',
        totals: { request: 14.1 * B, house_committee: 15.0 * B },
      },
      {
        slug: 'state',
        name: 'Department of State',
        totals: { request: 28.4 * B, house_committee: 31.9 * B, house_passed: 31.9 * B },
      },
      {
        slug: 'veterans-affairs',
        name: 'Department of Veterans Affairs',
        totals: { request: 139.6 * B, house_committee: 141.2 * B, house_passed: 141.2 * B },
      },
    ],
  },
}

export const departments: Record<string, Department> = {
  '2027/veterans-affairs': {
    fy: 2027,
    slug: 'veterans-affairs',
    name: 'Department of Veterans Affairs',
    totals: { request: 139.6 * B, house_committee: 141.2 * B, house_passed: 141.2 * B },
    accounts: [
      {
        id: 101,
        agency: 'Veterans Health Administration',
        name: 'Medical Services',
        subcommittee: 'milcon-va',
        amounts: {
          request: { amount: 71_000 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 71_400 * M, source_url: null, confidence: 'high' },
          house_passed: { amount: 71_400 * M, source_url: null, confidence: 'high' },
        },
        prior_year_enacted: 70_100 * M,
      },
      {
        id: 102,
        agency: 'Veterans Health Administration',
        name: 'Medical Community Care',
        subcommittee: 'milcon-va',
        amounts: {
          request: { amount: 34_000 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 34_600 * M, source_url: null, confidence: 'medium' },
          house_passed: { amount: 34_600 * M, source_url: null, confidence: 'medium' },
        },
        prior_year_enacted: 33_200 * M,
      },
      {
        id: 103,
        agency: 'Veterans Health Administration',
        name: 'Medical Facilities',
        subcommittee: 'milcon-va',
        amounts: {
          request: { amount: 9_300 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 9_500 * M, source_url: null, confidence: 'high' },
          house_passed: { amount: 9_500 * M, source_url: null, confidence: 'high' },
        },
        prior_year_enacted: 9_400 * M,
      },
      {
        id: 104,
        agency: 'Veterans Benefits Administration',
        name: 'General Operating Expenses',
        subcommittee: 'milcon-va',
        amounts: {
          request: { amount: 4_300 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 4_200 * M, source_url: null, confidence: 'low' },
          house_passed: { amount: 4_200 * M, source_url: null, confidence: 'low' },
        },
        prior_year_enacted: 4_250 * M,
      },
      {
        id: 105,
        agency: 'Departmental Administration',
        name: 'Construction, Major Projects',
        subcommittee: 'milcon-va',
        amounts: {
          request: { amount: 1_600 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 1_900 * M, source_url: null, confidence: 'high' },
          house_passed: { amount: 1_900 * M, source_url: null, confidence: 'high' },
        },
        prior_year_enacted: 1_700 * M,
      },
    ],
  },
  '2027/agriculture': {
    fy: 2027,
    slug: 'agriculture',
    name: 'Department of Agriculture',
    totals: { request: 27.9 * B, house_committee: 29.1 * B, house_passed: 29.1 * B },
    accounts: [
      {
        id: 201,
        agency: 'Agricultural Research Service',
        name: 'Salaries and Expenses',
        subcommittee: 'agriculture',
        amounts: {
          request: { amount: 1_750 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 1_820 * M, source_url: null, confidence: 'high' },
          house_passed: { amount: 1_820 * M, source_url: null, confidence: 'high' },
        },
        prior_year_enacted: 1_800 * M,
      },
      {
        id: 202,
        agency: 'Food Safety and Inspection Service',
        name: 'Salaries and Expenses',
        subcommittee: 'agriculture',
        amounts: {
          request: { amount: 1_230 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 1_240 * M, source_url: null, confidence: 'high' },
          house_passed: { amount: 1_240 * M, source_url: null, confidence: 'high' },
        },
        prior_year_enacted: 1_210 * M,
      },
      {
        id: 203,
        agency: 'Food and Nutrition Service',
        name: 'Special Supplemental Nutrition Program for Women, Infants, and Children (WIC)',
        subcommittee: 'agriculture',
        amounts: {
          request: { amount: 7_600 * M, source_url: null, confidence: 'medium' },
          house_committee: { amount: 7_400 * M, source_url: null, confidence: 'medium' },
          house_passed: { amount: 7_400 * M, source_url: null, confidence: 'medium' },
        },
        prior_year_enacted: 7_600 * M,
      },
      {
        // Funded in the Interior bill, not the Agriculture bill: departments span bills.
        id: 204,
        agency: 'Forest Service',
        name: 'Forest Service Operations',
        subcommittee: 'interior',
        amounts: {
          request: { amount: 1_500 * M, source_url: null, confidence: 'high' },
          house_committee: { amount: 1_550 * M, source_url: null, confidence: 'high' },
          house_passed: null,
        },
        prior_year_enacted: 1_520 * M,
      },
    ],
  },
}

export const bills: Record<string, Bill> = {
  '119/hr/9010': {
    congress: 119,
    type: 'hr',
    number: 9010,
    title: 'Military Construction, Veterans Affairs, and Related Agencies Appropriations Act, 2027',
    fy: 2027,
    kind: 'regular',
    subcommittees: ['milcon-va'],
    congress_gov_url: null,
    timeline: [
      {
        date: '2026-04-17',
        stage: 'house_subcommittee',
        text: 'Subcommittee approved the draft bill.',
      },
      {
        date: '2026-04-21',
        stage: 'house_committee',
        text: 'The House Committee on Appropriations reported an original measure.',
        detail: '58-0',
      },
      {
        date: '2026-05-15',
        stage: 'house_passed',
        text: 'On passage, passed by recorded vote.',
        detail: '400-15',
      },
      {
        date: '2026-05-18',
        stage: null,
        text: 'Received in the Senate.',
      },
    ],
    text_versions: [
      { code: 'rh', date: '2026-04-21', xml_url: null, pdf_url: null },
      { code: 'eh', date: '2026-05-15', xml_url: null, pdf_url: null },
    ],
  },
  '119/hr/6500': {
    congress: 119,
    type: 'hr',
    number: 6500,
    title: 'Continuing Appropriations, 2027 (through December 11, 2026)',
    fy: 2027,
    kind: 'cr',
    subcommittees: [],
    congress_gov_url: null,
    timeline: [
      { date: '2026-08-08', stage: 'senate_passed', text: 'Passed Senate.', detail: '90-6' },
      { date: '2026-09-01', stage: 'final_passage', text: 'Passed House.', detail: '370-48' },
      { date: '2026-09-02', stage: 'enacted', text: 'Signed by the President.' },
    ],
    text_versions: [{ code: 'enr', date: '2026-09-01', xml_url: null, pdf_url: null }],
  },
}

export const changeLists: Record<number, ChangeList> = {
  2027: {
    fy: 2027,
    changes: [
      {
        at: '2026-09-02T18:30:00Z',
        summary: 'Continuing resolution through Dec 11 signed into law.',
        bill: { congress: 119, type: 'hr', number: 6500, chamber: 'house' },
        stage: 'enacted',
      },
      {
        at: '2026-07-15T21:10:00Z',
        summary: 'House passed the National Security, Department of State bill, 217-209.',
        bill: { congress: 119, type: 'hr', number: 9011, chamber: 'house' },
        stage: 'house_passed',
      },
      {
        at: '2026-06-24T19:45:00Z',
        summary: 'House Appropriations Committee approved the Defense bill, 34-27.',
        bill: { congress: 119, type: 'hr', number: 9003, chamber: 'house' },
        stage: 'house_committee',
      },
    ],
  },
}
