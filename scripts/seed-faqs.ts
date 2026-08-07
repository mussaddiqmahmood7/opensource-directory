import { db } from '../db';
import { faqs } from '../db/schema';

type SeedFaq = {
  question: string;
  answer: string;
  placements: string[];
  orderIndex: number;
};

const groups: Record<string, Array<[string, string]>> = {
  home: [
    [
      'What is TiloBox?',
      'TiloBox is a curated directory for discovering **open-source**, *self-hostable*, and free-to-start software. Use [Browse](/browse) to explore tools by category, license, popularity, and alternatives.',
    ],
    [
      'How do I find the right open-source tool?',
      'Start with the problem you want to solve, then [browse the directory](/browse) and narrow results by category, license, popularity, or an existing product. **Always review** a tool page and its official documentation before choosing one.',
    ],
    [
      'Are all tools on TiloBox completely free?',
      'TiloBox prioritizes open-source, self-hostable, and free-to-start projects. A project may also offer paid hosting or services, so always check its license and official pricing or documentation.',
    ],
    [
      'Can I use tools from TiloBox commercially?',
      'Commercial use depends on the individual project’s **license**. Review the full license and any required notices before using, modifying, or distributing software in a business context. *This is practical guidance, not legal advice.*',
    ],
    [
      'Does TiloBox review every project for security?',
      'TiloBox is a discovery platform, not a security auditor. Evaluate a project’s maintenance, release history, documentation, security practices, and compatibility with your requirements before production use.',
    ],
  ],
  browse: [
    [
      'How can I search the TiloBox directory?',
      'Use search for a product name, feature, or use case, then refine results with **category**, license, popularity, and alternative filters. Open a tool page to explore the details behind each result.',
    ],
    [
      'What should I compare before choosing a tool?',
      'Compare:\n\n1. The core use case and features\n2. License and deployment model\n3. Documentation, maintenance, and integrations\n\nA small *proof of concept* is the best final check.',
    ],
    [
      'What do GitHub stars tell me about a project?',
      'Stars can indicate interest and community awareness, but they are not a guarantee of quality, security, or suitability. Consider them alongside recent maintenance, documentation, issue handling, and your own evaluation.',
    ],
    [
      'Can I filter tools by open-source license?',
      'Yes. Use the **license filter** to find projects under a specific license, then read the complete license text for the terms that apply to your intended use.',
    ],
    [
      'How do I find self-hosted software?',
      'Search by the problem you need to solve and review each project’s official deployment documentation. Confirm the hosting, security, backup, upgrade, and maintenance responsibilities before self-hosting.',
    ],
  ],
  submit: [
    [
      'What can I submit to TiloBox?',
      'Submit a credible **open-source project**, *self-hostable application*, or genuinely useful free tool that solves a real problem. [Submit a tool](/submit) with the official project link.',
    ],
    [
      'Do I need to be the creator to submit a tool?',
      'No. Community recommendations are welcome. Submit accurate information and link to the official project so the listing can be reviewed properly.',
    ],
    [
      'What makes a strong submission?',
      'A strong submission includes:\n\n- The **official URL**\n- A clear description and primary use case\n- Reliable details a visitor can verify\n\nWell-documented, maintained projects are easiest to review.',
    ],
    [
      'Will every submission be published?',
      'No. Listings are reviewed for relevance, clarity, credibility, and duplication. A submission may not be published if the project is incomplete, misleading, paid-only, or already listed.',
    ],
    [
      'How can I correct an existing listing?',
      'Use the submission or contact route to share the correction with a link to the official source. Include the exact detail that needs changing so it can be checked efficiently.',
    ],
  ],
  category: [
    [
      'How do I choose a tool in this category?',
      'Begin with your required workflow, then compare documentation, licensing, maintenance activity, deployment requirements, and integrations. Test the finalists with a small real-world use case.',
    ],
    [
      'Are tools in this category free to use?',
      'TiloBox focuses on open-source, self-hostable, and free-to-start software. Confirm the license and any hosted-service pricing on the individual project before adopting it.',
    ],
    [
      'Can I self-host tools in this category?',
      'Many listed projects can be self-hosted, but setup differs by project. Check official deployment guidance and plan for infrastructure, backups, security updates, and ongoing maintenance.',
    ],
    [
      'How should I compare tools in the same category?',
      'Compare the core job each tool performs, supported platforms, installation effort, documentation, license, integrations, and project health rather than relying on a single metric.',
    ],
    [
      'Are category listings verified for production use?',
      'No directory listing can guarantee production readiness. Review maintenance, security guidance, release history, and operational requirements, then test a tool in a non-production environment first.',
    ],
  ],
  alternative: [
    [
      'Why use an open-source alternative?',
      'An alternative can reduce recurring costs, increase data control, avoid vendor lock-in, or offer a workflow that fits your team better. The best option is the one that meets your practical requirements.',
    ],
    [
      'Will an alternative have the same features as the original product?',
      'Not always. Compare the official feature documentation, integrations, import and export options, and collaboration model before deciding whether it can replace a current workflow.',
    ],
    [
      'How should I plan a migration to an alternative?',
      'Identify critical data, integrations, permissions, and automations; make a backup; verify import support; run a pilot; and keep a rollback plan before moving production workloads.',
    ],
    [
      'Are the alternatives self-hosted?',
      'Some projects may be self-hosted while others offer hosted options. Review each listing and the official documentation to understand deployment, update, backup, and support responsibilities.',
    ],
    [
      'Can I use an alternative commercially?',
      'Commercial rights depend on the individual software license and your use case. Review the complete license and seek qualified legal advice for decisions that affect your business.',
    ],
  ],
  license: [
    [
      'What does an open-source license control?',
      'A license defines permissions and conditions for using, modifying, and distributing software. Read the full text for the obligations that apply to your particular use case.',
    ],
    [
      'Can I use licensed open-source software commercially?',
      'Many licenses allow commercial use, but their conditions differ. Verify the project’s **license**, notice requirements, and distribution obligations before relying on it commercially. *Seek legal advice for material business decisions.*',
    ],
    [
      'Does a license indicate project quality or security?',
      'No. A license is a legal framework, not a quality, security, or maintenance rating. Evaluate those factors separately through documentation, releases, issue activity, and testing.',
    ],
    [
      'Do I need to preserve copyright or license notices?',
      'Requirements vary by license and how you use or distribute the software. Preserve required notices and review the license text before shipping a product that includes the project.',
    ],
    [
      'What else should I compare besides a license?',
      'Consider features, compatibility, documentation, maintenance, hosting model, integrations, support needs, and the operational work your team can take on.',
    ],
  ],
  popularity: [
    [
      'What do GitHub stars indicate?',
      'Stars measure interest and awareness—not guaranteed quality, security, or fit. Use them alongside:\n\n- Documentation\n- Release activity\n- Issue response\n- Hands-on evaluation',
    ],
    [
      'Are popular tools always the best choice?',
      'No. A less-known project may better match your stack, privacy needs, budget, or deployment model. Start with your requirements and use popularity as supporting context.',
    ],
    [
      'How should I compare popular projects?',
      'Compare their use cases, license, maintenance, documentation, integrations, hosting options, and adoption effort. Check official sources before making a final decision.',
    ],
    [
      'Are popular projects free to use?',
      'TiloBox focuses on open-source, self-hostable, and free-to-start projects. Confirm the individual project’s license and any optional hosted plans for the actual cost and rights.',
    ],
    [
      'Can a popular project be used in production?',
      'Possibly, but popularity alone is not enough. Validate security, performance, licensing, support expectations, backups, and operational ownership in a test environment first.',
    ],
  ],
};

async function seedFaqs() {
  const defaultFaqs: SeedFaq[] = Object.entries(groups).flatMap(
    ([placement, entries]) =>
      entries.map(([question, answer], index) => ({
        question,
        answer,
        placements: [placement],
        orderIndex: index + 1,
      }))
  );

  console.log('Replacing FAQs with curated page-specific content...');
  await db.transaction(async (tx) => {
    await tx.delete(faqs);
    await tx.insert(faqs).values(defaultFaqs);
  });
  console.log(`Inserted ${defaultFaqs.length} curated FAQs.`);
}

seedFaqs().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
