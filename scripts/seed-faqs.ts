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
      'TiloBox is a curated directory created to simplify discovering **open-source**, *self-hostable*, and free-to-start software. Instead of searching through scattered repositories and articles, you can use our [Browse directory](/browse) to explore everything in one organized place.',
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
      'TiloBox is a discovery platform, not a security auditor. Evaluate a project’s maintenance, release history, documentation, security practices, and compatibility with your requirements before production use. Have a question? [Contact us](mailto:hello@tilobox.com) anytime.',
    ],
  ],
  browse: [
    [
      'How can I search the TiloBox directory?',
      'Use search for a product name, feature, or use case, then refine results with **category**, license, popularity, and alternative filters. Open a tool page to explore the details behind each result.',
    ],
    [
      'What should I compare before choosing a tool?',
      'Compare:\n\n*   The core use case and features\n*   License and deployment model\n*   Documentation, maintenance, and integrations\n\nA small *proof of concept* is the best final check.',
    ],
    [
      'What do GitHub stars tell me about a project?',
      'Stars can indicate interest and community awareness, but they are not a guarantee of quality, security, or suitability. Consider them alongside recent maintenance, documentation, issue handling, and your own evaluation.',
    ],
    [
      'Can I filter tools by open-source license?',
      'Yes. Use the **license filter** on the [Browse page](/browse) to find projects under a specific license, then read the complete license text for the terms that apply to your intended use.',
    ],
    [
      'How do I find self-hosted software?',
      'Search by the problem you need to solve and review each project’s official deployment documentation. Confirm the hosting, security, backup, upgrade, and maintenance responsibilities before self-hosting.',
    ],
  ],
  submit: [
    [
      'What can I submit to TiloBox?',
      'Submit a credible **open-source project**, *self-hostable application*, or genuinely useful free tool that solves a real problem. Ready? [Submit a tool here](/submit) with the official project link.',
    ],
    [
      'Do I need to be the creator to submit a tool?',
      'No. Community recommendations are welcome. Submit accurate information and link to the official project so the listing can be reviewed properly.',
    ],
    [
      'What makes a strong submission?',
      'A strong submission includes:\n\n*   The **official URL**\n*   A clear description and primary use case\n*   Reliable details a visitor can verify\n\nWell-documented, maintained projects are easiest to review.',
    ],
    [
      'Will every submission be published?',
      'No. Listings are reviewed for relevance, clarity, credibility, and duplication. A submission may not be published if the project is incomplete, misleading, paid-only, or already listed.',
    ],
    [
      'How can I correct an existing listing?',
      'Use the [Submit a tool](/submit) page or [reach out to us](mailto:hello@tilobox.com) to share the correction with a link to the official source. Include the exact detail that needs changing so it can be checked efficiently.',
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
      'Consider features, compatibility, documentation, maintenance, hosting model, integrations, support needs, and the operational work your team can take on. For help, [contact us](mailto:hello@tilobox.com).',
    ],
  ],
  popularity: [
    [
      'What do GitHub stars indicate?',
      'Stars measure interest and awareness—not guaranteed quality, security, or fit. Use them alongside:\n\n*   Documentation\n*   Release activity\n*   Issue response\n*   Hands-on evaluation',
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
  faq: [
    [
      'Who built TiloBox?',
      "Hi, I'm **Mussaddiq Mahmood**, a Full Stack Web Developer. Whenever I look for free and open-source projects, I usually have to search through many repositories, websites, and articles to collect useful resources. I created this platform to simplify that process by gathering everything in one place.",
    ],
    [
      'How are new tools added to TiloBox?',
      'The community contributes by sharing useful resources, and I regularly add new tools and projects that I discover. My automated agents also help collect and organize new resources over time to keep the directory fresh.',
    ],
    [
      'How can I contact the founder?',
      "If you'd like to connect, suggest a collaboration, or just have a coffee chat, feel free to reach me directly on [GitHub](https://github.com/mussaddiqmahmood7) or [LinkedIn](https://www.linkedin.com/in/mussaddiq-mahmood).",
    ],
    [
      'How frequently is the directory updated?',
      'TiloBox is updated constantly. Between community submissions, personal curation, and automated discovery agents, new open-source software and tools are added every week.',
    ],
    [
      "What if I can't find a specific tool?",
      "If you know of a great tool that isn't listed, please [submit it here](/submit). If you're looking for a specific solution and can't find it, try browsing our [Categories](/browse) or checking the Alternatives tab for a similar product.",
    ],
    [
      'How do I find big software alternatives on TiloBox?',
      'If you are looking to move away from expensive, proprietary software (like Slack, Notion, or Shopify), you can use our [Alternatives directory](/alternatives) or simply use the search bar. We catalog hundreds of open-source projects designed as direct replacements for "big tech" products, giving you full control over your data.',
    ],
    [
      'Why should my company choose open-source over proprietary software?',
      'Open-source software offers significant advantages: **No vendor lock-in**, complete ownership of your data, transparent security audits (the code is public), and the ability to customize the software to your exact needs. Furthermore, self-hosting often reduces long-term operational costs drastically.',
    ],
    [
      'Is all the software listed here completely free?',
      'TiloBox prioritizes open-source and free-to-start software. While the core code is usually free, some projects may charge for managed cloud hosting, premium support, or enterprise plugins. Always check the official license and pricing page of a tool before adopting it into your workflow.',
    ],
    [
      'What does "Self-Hostable" mean?',
      'Self-hostable means you can download the software and run it on your own servers, your own cloud infrastructure (like AWS, DigitalOcean, or a Raspberry Pi), or your own local network. This guarantees maximum privacy and control, as your data never leaves your environment.',
    ],
    [
      'How do you decide which tools get featured?',
      'We curate tools based on several factors: **Utility** (does it solve a real problem well?), **Activity** (is the project actively maintained on GitHub?), **Transparency** (is the license clear?), and **Documentation** (can a user figure out how to deploy it?). We also heavily rely on community submissions!',
    ],
    [
      'Can I submit my own open-source project?',
      'Absolutely! We love supporting indie hackers and open-source contributors. You can [submit a tool](/submit) directly through our portal. We review submissions manually to ensure they meet our quality standards before publishing them to the directory.',
    ],
    [
      'I found outdated information. How can I fix it?',
      'Open-source moves fast, and sometimes a tool changes its license or deployment method. If you spot an error, please [contact us](mailto:hello@tilobox.com) with the correct information and a link to the official source, and we will update the listing immediately.',
    ],
    [
      'Do I need to be a developer to use these tools?',
      'Not necessarily! While some tools require command-line knowledge to self-host (using Docker, for example), many open-source projects offer one-click deployments through platforms like Render, Railway, or fully managed cloud versions that are just as easy to use as proprietary software.',
    ],
    [
      'How does TiloBox make money?',
      'Our primary goal is to support the open-source ecosystem. In the future, we may offer verified developer badges, sponsored (but clearly marked) placements, or premium insights for enterprise users, but the core directory will always remain free and unbiased.',
    ],
    [
      'Are open-source tools safe to use?',
      'Open-source tools are uniquely transparent because anyone can inspect the code for vulnerabilities. However, "open" does not automatically mean "secure." Always review a project\'s issue tracker, recent commit history, and community health before deploying it in a production environment.',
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
