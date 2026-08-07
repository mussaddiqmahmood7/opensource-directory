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
      'TiloBox is a directory for discovering free, open-source, self-hostable, and free-to-start software. Use the [Browse directory](/browse) to search listings and narrow them by category, license, popularity, or alternative.',
    ],
    [
      'How do I find the right open-source tool?',
      'Start with the problem you want to solve, then [browse the directory](/browse) and narrow results by category, license, popularity, or an existing product. **Always review** a tool page and its official documentation before choosing one.',
    ],
    [
      'Are all tools on TiloBox completely free?',
      'No. A listing can link to free or open-source software that also has paid hosting, support, or enterprise offerings. Check the project’s official license, pricing, and documentation before choosing it.',
    ],
    [
      'Can I use tools from TiloBox commercially?',
      'Commercial use depends on the individual project’s **license**. Review the full license and any required notices before using, modifying, or distributing software in a business context. *This is practical guidance, not legal advice.*',
    ],
    [
      'Does TiloBox review every project for security?',
      'TiloBox is a discovery platform, not a security auditor. Evaluate a project’s maintenance, release history, documentation, security practices, and compatibility with your requirements before production use. Have a question? [Contact us](/#contact).',
    ],
  ],
  browse: [
    [
      'How can I search the TiloBox directory?',
      'Use the search field for a product name or keyword, then narrow results with the **category**, license, popularity, and alternative filters. Open a tool page to review the available listing details and official links.',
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
      'You can submit an open-source project, free product, or AI resource through the [submission form](/submit). Include the tool name and at least a GitHub repository or website URL so it can be reviewed.',
    ],
    [
      'Do I need to be the creator to submit a tool?',
      'No. Community recommendations are welcome. Submit accurate information and link to the official project so the listing can be reviewed properly.',
    ],
    [
      'What makes a strong submission?',
      'Provide the official GitHub repository or website, an optional logo URL, and any useful context in the note to reviewer. An email address is optional and is used only if clarification is needed.',
    ],
    [
      'Will every submission be published?',
      'No. Every submission is reviewed before it appears in the directory. The form does not promise that a submitted tool will be published.',
    ],
    [
      'How can I correct an existing listing?',
      'Use the contact form on the home page and select **Listing correction**. Include the listing, the detail that needs changing, and a link to an official source where possible.',
    ],
  ],
  category: [
    [
      'How do I choose a tool in this category?',
      'Begin with your required workflow, then compare documentation, licensing, maintenance activity, deployment requirements, and integrations. Test the finalists with a small real-world use case.',
    ],
    [
      'Are tools in this category free to use?',
      'Availability and pricing depend on the individual project. Check its official license, pricing, and documentation before adopting it.',
    ],
    [
      'Can I self-host tools in this category?',
      'Self-hosting availability and setup differ by project. Check the project’s official deployment guidance and plan for infrastructure, backups, security updates, and ongoing maintenance.',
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
      'Some projects may support self-hosting and others may offer hosted options. Review each project’s official documentation to confirm its deployment, update, backup, and support requirements.',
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
      'Consider features, compatibility, documentation, maintenance, hosting model, integrations, support needs, and the operational work your team can take on. For help, use the [contact form](/#contact).',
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
      'A project’s license and any optional hosted plans determine its cost and usage rights. Verify both in the project’s official sources.',
    ],
    [
      'Can a popular project be used in production?',
      'Possibly, but popularity alone is not enough. Validate security, performance, licensing, support expectations, backups, and operational ownership in a test environment first.',
    ],
  ],
  faq: [
    [
      'Who created TiloBox?',
      'TiloBox was created by **Mussaddiq Mahmood**, a Full Stack Web Developer. The project grew from his experience of searching across repositories, websites, and articles for useful free and open-source software.',
    ],
    [
      'How are new tools added to TiloBox?',
      'Tools can come from community submissions and ongoing research. Submitted tools enter a review process before they appear in the directory; automated workflows may also help identify and organize potential resources.',
    ],
    [
      'How can I support the TiloBox project?',
      'You can support the project by [submitting a tool](/submit), sharing the directory, or sending feedback through the contact form. You can also connect with Mussaddiq on [GitHub](https://github.com/mussaddiqmahmood7) or [LinkedIn](https://www.linkedin.com/in/mussaddiq-mahmood).',
    ],
    [
      'How can I contact the founder?',
      "If you'd like to connect, suggest a collaboration, or have a tool suggestion for TiloBox, feel free to reach out to **Mussaddiq Mahmood** directly on [GitHub](https://github.com/mussaddiqmahmood7) or [LinkedIn](https://www.linkedin.com/in/mussaddiq-mahmood).",
    ],
    [
      'Is TiloBox a solo project?',
      'Yes, TiloBox is founded and actively maintained by **Mussaddiq Mahmood**. While he manages the platform and curates the directory, the project benefits greatly from the broader community’s tool submissions and feedback.',
    ],
    [
      'What inspired Mussaddiq to build this platform?',
      'As a Full Stack Web Developer, Mussaddiq noticed that discovering credible open-source and self-hostable tools required digging through scattered repositories and outdated articles. He built TiloBox to solve this discovery problem and create a single, organized hub for developers.',
    ],
    [
      'Does the founder personally review all submissions?',
      'Yes. Mussaddiq personally reviews every tool submitted to the directory. This hands-on curation ensures that all listings meet the platform’s standards for quality, utility, and relevance.',
    ],
    [
      'How frequently is the directory updated?',
      'There is no published update schedule. The directory changes as listings are researched, reviewed, and maintained.',
    ],
    [
      "What if I can't find a specific tool?",
      'Try a broader keyword and the filters on the [Browse page](/browse), including the Alternatives filter. If you know of a useful missing tool, you can [submit it](/submit) for review.',
    ],
    [
      'How do I find alternatives to a product?',
      'Search for the product name or use the **Alternatives** filter on the [Browse page](/browse). Each result still needs to be compared against your required features, migration options, hosting model, and license.',
    ],
    [
      'Why should my company choose open-source over proprietary software?',
      'Open-source software can offer source-code access, customization, portability, and self-hosting options. The trade-offs can include deployment, maintenance, support, security, and compliance work, so assess the project against your company’s needs.',
    ],
    [
      'Is all the software listed here completely free?',
      'No. Free and open-source software can still have paid hosting, premium features, support, or other services. Check each project’s official license and pricing information.',
    ],
    [
      'What does "Self-Hostable" mean?',
      'Self-hostable means the project documents a way to run it on infrastructure you operate, such as a server, cloud account, or local network. It does not itself guarantee privacy or security; those depend on your configuration, integrations, and operations.',
    ],
    [
      'How do you decide which tools get featured?',
      'Featured listings are managed in the directory by TiloBox administrators. The site does not publish a fixed set of selection criteria, so featured status should not be treated as a quality, security, or suitability guarantee.',
    ],
    [
      'Can I submit my own open-source project?',
      'Yes. Use the [submission form](/submit) with the tool name and at least one GitHub repository or website URL. Every submission is reviewed before it appears in the directory.',
    ],
    [
      'I found outdated information. How can I fix it?',
      'Use the contact form on the home page and select **Listing correction**. Include the listing, the correction, and an official source where possible. Corrections are reviewed; the site does not promise an immediate update.',
    ],
    [
      'Do I need to be a developer to use these tools?',
      'Not necessarily. The directory can help you discover options, but the setup experience depends on each project. Read the project’s official documentation to understand the skills, hosting, and support it requires.',
    ],
    [
      'Does TiloBox have paid listings or sponsorships?',
      'The current site does not publish information about paid listings, sponsorships, or a revenue model. Do not infer endorsement, security, or suitability from a listing’s placement.',
    ],
    [
      'Are open-source tools safe to use?',
      'Open source does not automatically mean secure. Before production use, review the project’s security guidance, maintenance and release history, issue handling, and operational fit, then test it in a non-production environment.',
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
