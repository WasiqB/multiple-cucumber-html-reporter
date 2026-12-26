import { Cloud, History, MessageSquare, ShieldCheck, Sparkles, Unplug } from 'lucide-react';
import Link from 'next/link';
import { CtaBand, PageHero, PageShell, PrimaryCta, SecondaryCta, SectionHeading } from '@/components/marketing';
import { TallyForm } from '@/components/tally-form';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { CLOUD_WAITLIST_URL, USER_SURVEY_URL } from '@/lib/tally';

const capabilities = [
  {
    icon: Cloud,
    title: 'Hosted shareable links',
    description: 'Publish a report once and share a stable link with teammates and stakeholders.',
  },
  {
    icon: History,
    title: 'Cross-run history and trends',
    description: 'Compare runs over time so regressions and recovery are visible without hunting through artifacts.',
  },
  {
    icon: Unplug,
    title: 'Flaky test detection',
    description: 'Spot scenarios that pass and fail across runs so the team can quarantine noise.',
  },
  {
    icon: Sparkles,
    title: 'AI failure triage',
    description: 'Group related failures and surface likely causes so debugging starts with context.',
  },
  {
    icon: MessageSquare,
    title: 'Team chat and test-management integrations',
    description: 'Connect report outcomes with Slack, Teams, Discord, TestRail, Xray, and similar tools.',
  },
  {
    icon: ShieldCheck,
    title: 'Open source stays MIT',
    description: 'multiple-cucumber-html-reporter remains MIT licensed and free forever. Cloud Reports is optional.',
  },
];

const surveyTopics = [
  'Test frameworks and result formats your team uses',
  'CI and report-sharing pain points',
  'Integrations such as Slack, Teams, Discord, TestRail, and Xray',
  'Team needs and budget for hosted reporting',
];

export default function CloudPage() {
  return (
    <PageShell>
      <PageHero
        badge='Coming soon'
        title={
          <>
            Cloud Reports for teams that need to{' '}
            <span className='text-emerald-600 dark:text-emerald-500'>share and track runs</span>
          </>
        }
        description='Hosted shareable links, cross-run history, flaky test detection, AI failure triage, and team integrations. The core open-source reporter stays MIT and free forever.'
      >
        <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row'>
          <Link
            href='#waitlist'
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-11 justify-center rounded-full bg-emerald-600 px-6 font-bold text-white hover:bg-emerald-700 hover:text-white sm:h-12',
            )}
          >
            Join the Waitlist
          </Link>
          <Link
            href='#survey'
            className={cn(
              buttonVariants({ size: 'lg', variant: 'outline' }),
              'h-11 justify-center rounded-full px-6 font-semibold sm:h-12',
            )}
          >
            Take the 2-Minute Survey
          </Link>
        </div>
      </PageHero>

      <section className='container mx-auto px-4 sm:px-6'>
        <SectionHeading
          eyebrow='What Cloud Reports adds'
          title='Keep local HTML reports. Add hosted collaboration when you need it.'
          description='Cloud Reports is being designed around the jobs teams already do after mchr finishes: share, compare, and follow up.'
        />
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className='rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950'
              >
                <Icon className='mb-3 h-5 w-5 text-emerald-500' />
                <h2 className='mb-2 text-lg font-bold'>{item.title}</h2>
                <p className='text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id='waitlist' className='container mx-auto max-w-4xl scroll-mt-24 px-4 sm:px-6'>
        <SectionHeading
          align='left'
          eyebrow='Waitlist'
          title='Join the Waitlist'
          description='Leave your details and we will reach out when Cloud Reports is ready for early teams.'
        />
        <div className='rounded-2xl bg-white p-0 scheme-light'>
          <TallyForm
            url={CLOUD_WAITLIST_URL}
            title='Cloud Reports waitlist'
            fallbackTitle='Waitlist form coming soon'
            fallbackDescription='The Cloud Reports waitlist is not open yet. Check back shortly, or star the project on GitHub to follow progress. The open-source reporter remains available today.'
            openLabel='Open waitlist form'
          />
        </div>
      </section>

      <section id='survey' className='container mx-auto max-w-4xl scroll-mt-24 px-4 sm:px-6'>
        <SectionHeading
          align='left'
          eyebrow='Feedback'
          title='2-Minute User Survey'
          description='Help shape Cloud Reports and the open-source reporter. The survey covers:'
        />
        <ul className='mb-6 grid grid-cols-1 gap-2 sm:grid-cols-2'>
          {surveyTopics.map((topic) => (
            <li
              key={topic}
              className='rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300'
            >
              {topic}
            </li>
          ))}
        </ul>
        <div className='rounded-2xl bg-white p-0 scheme-light'>
          <TallyForm
            url={USER_SURVEY_URL}
            title='User survey'
            fallbackTitle='Survey form coming soon'
            fallbackDescription='The user survey is not open yet. When it is published, this section will collect framework, CI, sharing, integration, and budget feedback.'
            openLabel='Open survey'
          />
        </div>
      </section>

      <CtaBand
        title='The open-source reporter is ready today'
        description='Generate HTML reports and an Email-able Report with mchr while Cloud Reports is in planning.'
      >
        <PrimaryCta href='/docs'>Read the Docs</PrimaryCta>
        <SecondaryCta href='/community'>Visit Community</SecondaryCta>
      </CtaBand>
    </PageShell>
  );
}
