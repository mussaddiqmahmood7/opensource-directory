export type PageFaq = { id: string; question: string; answer: string };

const faq = (id: string, question: string, answer: string): PageFaq => ({
  id,
  question,
  answer,
});

export function getAboutFaqs(): PageFaq[] {
  return [
    faq(
      'purpose',
      'Why was TiloBox created?',
      'TiloBox was created to make discovering useful open-source and free software less fragmented. It brings promising projects into one directory so people can research options more efficiently.'
    ),
    faq(
      'audience',
      'Who is TiloBox for?',
      'TiloBox is for developers, designers, makers, teams, and anyone looking for practical open-source, self-hostable, or free-to-start software.'
    ),
    faq(
      'discovery',
      'How does TiloBox discover software projects?',
      'Projects can be discovered through research and community contributions. Each listing should still be evaluated against the project’s official documentation and sources before adoption.'
    ),
    faq(
      'submit',
      'Can I recommend a project for TiloBox?',
      'Yes. Community recommendations help surface useful tools. Use the submission page and include the official project link and a clear description of what it solves.'
    ),
    faq(
      'contact',
      'How can I get in touch with TiloBox?',
      'You can use the available contact options or connect through the developer profile links on this page for questions, feedback, or a project recommendation.'
    ),
  ];
}

export function getCategoryFaqs(category: string): PageFaq[] {
  return [
    faq(
      'choose',
      `How do I choose the right ${category} tool?`,
      `Start with the job you need the tool to do, then compare documentation, licensing, maintenance activity, deployment requirements, and integrations. Open individual tool pages to review the details before committing to a workflow.`
    ),
    faq(
      'free',
      `Are the ${category} tools on TiloBox free to use?`,
      `TiloBox focuses on open-source, self-hostable, and free-to-start software. Availability and commercial-use rights still depend on each project's license and any hosted services it offers, so check the listing and official terms.`
    ),
    faq(
      'compare',
      `What should I compare between ${category} tools?`,
      `Compare the core use case, supported platforms, installation effort, documentation, community activity, license, and the features you need today. The directory's filters and tool pages help you narrow a shortlist.`
    ),
    faq(
      'host',
      `Can I self-host a ${category} tool?`,
      `Many projects in this category can be self-hosted, but the exact setup differs by project. Check its official documentation and confirm infrastructure, security, backup, and maintenance requirements before installing it.`
    ),
    faq(
      'production',
      `How can I evaluate a ${category} tool for production?`,
      `Review releases, maintenance history, documentation, license, open issues, security guidance, and compatibility with your environment. Test it outside production first; TiloBox is a discovery resource, not a security or compliance review.`
    ),
  ];
}

export function getAlternativeFaqs(product: string): PageFaq[] {
  return [
    faq(
      'why',
      `Why look for an alternative to ${product}?`,
      `People commonly compare alternatives to reduce recurring costs, gain more control over their data, avoid vendor lock-in, or find a workflow that better fits their team. The best choice depends on the features and support you need.`
    ),
    faq(
      'features',
      `Do these alternatives have all of ${product}'s features?`,
      `Not necessarily. An alternative may excel at the core workflow while offering a different interface, integration set, or collaboration model. Compare official feature documentation and test the critical parts of your workflow before migrating.`
    ),
    faq(
      'migration',
      `How should I plan a migration away from ${product}?`,
      `Identify the data, integrations, permissions, and automations you rely on. Check import and export support, make a backup, run a small pilot, and keep a rollback plan before moving a full team or production data.`
    ),
    faq(
      'hosting',
      `Are the ${product} alternatives self-hosted?`,
      `Some may be self-hosted and others may offer hosted options. Open each listing and its official documentation to confirm the deployment model, operating requirements, and who is responsible for updates and backups.`
    ),
    faq(
      'commercial',
      `Can I use a ${product} alternative commercially?`,
      `Commercial use depends on the individual project's license, not simply on whether it is free or open source. Review the license and terms, especially when you distribute modified software or use it in a regulated environment.`
    ),
  ];
}

export function getLicenseFaqs(license: string): PageFaq[] {
  return [
    faq(
      'meaning',
      `What does the ${license} license mean for a software project?`,
      `A license sets the legal permissions and conditions for using, modifying, and distributing software. The exact obligations depend on the license text and how you plan to use the project.`
    ),
    faq(
      'commercial',
      `Can I use ${license}-licensed software commercially?`,
      `Many open-source licenses permit commercial use, but you must follow their conditions. Read the full license for each project and get qualified legal advice when the decision affects your business or product.`
    ),
    faq(
      'compare',
      `How do I compare tools released under the ${license} license?`,
      `The license is only one decision factor. Also compare features, project health, documentation, compatibility, deployment model, and the maintenance effort your team can support.`
    ),
    faq(
      'notices',
      `Do I need to keep notices when using ${license}-licensed software?`,
      `Requirements vary by license and by whether you modify or redistribute the software. Preserve required notices and review the license text and project documentation before shipping or distributing it.`
    ),
    faq(
      'security',
      `Is a ${license} license a guarantee that a tool is secure or maintained?`,
      `No. A license defines legal terms; it does not measure security, quality, or project activity. Evaluate releases, documentation, issue handling, and security practices separately.`
    ),
  ];
}

export function getPopularityFaqs(stars: string): PageFaq[] {
  return [
    faq(
      'signal',
      `What does ${stars} GitHub stars indicate?`,
      `GitHub stars are a useful signal of interest, not a guarantee of quality, security, or fit. Use them alongside maintenance activity, documentation, issue response, and your own evaluation.`
    ),
    faq(
      'best',
      `Are the most-starred tools always the best choice?`,
      `Not always. A less-known project may better match your stack, privacy needs, budget, or deployment model. Shortlist tools by requirements first, then use popularity as a supporting signal.`
    ),
    faq(
      'compare',
      `How should I compare popular open-source tools?`,
      `Check the problem each tool solves, the license, release cadence, documentation, integrations, hosting options, and adoption effort. Visit official sources before deciding.`
    ),
    faq(
      'free',
      `Are these popular tools free to use?`,
      `TiloBox prioritizes open-source, self-hostable, and free-to-start projects. A project's license and optional hosted plans determine the exact cost and rights, so verify them on the listing and official website.`
    ),
    faq(
      'production',
      `Can I use a popular GitHub project in production?`,
      `Possibly, but popularity alone is not enough. Validate security, performance, support expectations, licensing, and operational ownership in a test environment before using any project for production workloads.`
    ),
  ];
}

type ToolFaqInput = {
  name: string;
  category: string;
  license: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
  alternatives: { name: string }[];
};

export function getToolFaqs(tool: ToolFaqInput): PageFaq[] {
  const alternative = tool.alternatives[0]?.name;
  const sources = [
    tool.githubUrl && 'GitHub repository',
    tool.websiteUrl && 'official website',
  ]
    .filter(Boolean)
    .join(' and ');
  return [
    faq(
      'purpose',
      `What is ${tool.name} used for?`,
      `${tool.name} is listed as a ${tool.category} tool on TiloBox. Review the overview, features, and official documentation on this page to decide whether it solves your specific workflow.`
    ),
    faq(
      'start',
      `How do I get started with ${tool.name}?`,
      `Start with the project's ${sources || 'official documentation'} for supported installation and deployment instructions. Test the setup with representative data or a small project before rolling it out more widely.`
    ),
    faq(
      'license',
      `What license does ${tool.name} use?`,
      tool.license
        ? `${tool.name} is listed under the ${tool.license} license. Read the complete license text and the project's notices before using, modifying, or distributing the software.`
        : `The license is not currently listed for ${tool.name}. Confirm it in the official repository or documentation before using it, especially for commercial or distribution scenarios.`
    ),
    faq(
      'production',
      `Is ${tool.name} ready for production use?`,
      `Production readiness depends on your requirements. Review maintenance activity, security practices, documentation, backup and upgrade procedures, and compatibility with your stack; then validate it in a non-production environment.`
    ),
    faq(
      'alternative',
      alternative
        ? `Is ${tool.name} an alternative to ${alternative}?`
        : `How does ${tool.name} compare with similar ${tool.category} tools?`,
      alternative
        ? `${tool.name} is listed as an alternative to ${alternative}. Compare the core workflow, deployment model, integrations, and licensing against your must-have requirements before switching.`
        : `Compare ${tool.name}'s workflow, hosting model, integrations, documentation, license, and maintenance activity with the related tools shown on this page.`
    ),
  ];
}
