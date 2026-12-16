import type { DesignAssetsConfig } from '../types/profile';

const TASTE_ARCHIVE_GUARD_MARKDOWN = `---
name: taste-archive-guard
description: 个人审美档案护栏（参考图转客观词典、真实像素取色、对比度矩阵门禁、本地风格锁与跨项目偏好沉淀）
---

# taste-archive-guard · 个人审美档案护栏

1. 客观词汇替代空泛形容（明确底色、字阶、留白比例与网格结构，禁用“高级、大气”等空词）。
2. 严禁清单写进首条规则（禁止蓝紫霓虹渐变、等宽三连特性卡、图片叠碎角标与无意义发光阴影）。
3. 色板先算对比度再上屏（承字色严格满足 4.5:1 起，不达标浅色仅用于细线或装饰面）。
4. 项目风格写入本地锁文件（\`.tastemaker/style-lock.md\`，新会话先读锁文件再写页面）。
5. 改稿偏好沉淀进决策日志（\`decisions.log\` 记录保留或否决原因，形成跨会话证据）。
6. 学骨架不复制原站素材（业务主体、文案数据与摄影图片按当前需求全部重建）。
7. 核心页面先三选一再精修（高权重页面先出 3 套差异化方向，定骨架后再做 3 个细节变体）。
8. 交付前执行机械清零扫描（检查破折号滥用、低对比度灰字、多余边框与减弱动效适配）。`;

export const designAssetsData: DesignAssetsConfig = {
  sectionTitle: '沉淀的设计资产',
  sectionSubcopy:
    '将 AI 时代的审美品味转化为可复用的规则文件与高信号工具栈，点击展开阅读、一键复制或直达访问。',
  skillArchive: {
    eyebrow: '01 / DESIGN SKILL',
    badge: 'MIT 开源 · 可执行',
    title: '参考图变审美品味库',
    subtitle: '3 个开源设计 Skill · 10 条档案验收 · 一份中文规则文件',
    intro:
      '每次重开会话都反复口头解释“高级、克制”，是因为审美品味只停留在聊天上下文里。借助三支 MIT 开源仓库，将参考截图沉淀为客观设计词典、像素级对比度契约、交互动效工程准则与本机长期记忆文件。',
    workflowSteps: [
      {
        step: '01',
        title: '沉淀灵感词典',
        description:
          '拉取 taste-vault 本地起服务，把高级截图按合集归档，写清 House DNA 坚持项与严禁清单。',
      },
      {
        step: '02',
        title: '像素取色锁风格',
        description:
          '安装 tastemaker，对参考图跑真实像素取色与对比度矩阵，生成 .tastemaker/style-lock.md 锁死整站变量。',
      },
      {
        step: '03',
        title: '跨项目复用质检',
        description:
          '将改稿保留与否决证据沉淀进 ~/.tastemaker/profile.md，交稿前跑 taste_score.py 清掉机械缺陷。',
      },
    ],
    repositories: [
      {
        id: 'tastemaker',
        name: 'codeswithroh/tastemaker',
        shortName: 'tastemaker',
        url: 'https://github.com/codeswithroh/tastemaker',
        badge: 'MIT · ★654',
        summary:
          '参考图像素取色、OKLCH 配色与对比度矩阵、style-lock 与个人长期档案、0–100 分反 AI 味扫描。',
        boundary: '对比度只保可读性，字体配对与插画为有限预设。',
      },
      {
        id: 'taste-vault',
        name: 'cth9191/taste-vault',
        shortName: 'taste-vault',
        url: 'https://github.com/cth9191/taste-vault',
        badge: 'MIT · ★124',
        summary:
          '零构建本地灵感图库，46 份示例与 12 组风格合集、House DNA 严禁清单、3 图并排对比导出组合简报及 reference-to-design 技能。',
        boundary: '内置图需换自家素材，自动识图入库需本地命令行。',
      },
      {
        id: 'emil-skills',
        name: 'emilkowalski/skills',
        shortName: 'emil-skills',
        url: 'https://github.com/emilkowalski/skills',
        badge: 'MIT · ★65.8k',
        summary:
          '22 项设计工程与交互动效 Skill（含 emil-design-eng、animate、review-animations、apple-design、mobile-native、learn-taste 等），将 Vercel/Linear 级动效曲线、手势打断与界面品味规则沉淀为可执行技能。',
        boundary: '偏交互动效与设计工程打磨，需搭配配色/视觉基线或 DESIGN.md 协同使用。',
      },
    ],
    whereToStart:
      '挑收藏夹里最耐看的 5 张官网或海报图，先用 taste-vault 建小合集并写 5 条严禁项；接新需求时挑 2 张导出组合简报，交给 tastemaker 提取真实像素色板并落盘 style-lock.md；进入交互实现与细节打磨阶段，再叠加 emilkowalski/skills 的动效曲线、手势审查与 learn-taste 偏好收敛，跑通从视觉定调到交互工程的私有审美资产闭环。',
    checklist: [
      {
        index: '01',
        anchor: '3 张上限 · 参考图并排不超载',
        detail: '单次任务在 taste-vault 最多挑 2–3 张同家族参考图并排提炼简报，塞太多风格会互相打架。',
      },
      {
        index: '02',
        anchor: '2 张清单 · 坚持项与严禁项并重',
        detail: 'House DNA 既写清偏好的留白与字重，更写死严禁蓝紫渐变、三连套壳卡等具体雷区。',
      },
      {
        index: '03',
        anchor: '100% 像素 · 真像素取色不凭感觉',
        detail: '优先用 extract_palette.py 读取参考图真实像素值，避免靠文字形容氛围再瞎猜色号。',
      },
      {
        index: '04',
        anchor: '4.5 : 1 起 · 对比度矩阵先于排版',
        detail: '用 check_contrast.py --matrix 算清承字色与边框色，杜绝灰字看不清。',
      },
      {
        index: '05',
        anchor: '3 个文件 · 记忆落盘不依赖会话',
        detail: 'style-lock.md 锁当前项目，decisions.log 记取舍证据，profile.md 沉淀跨项目个人偏好。',
      },
      {
        index: '06',
        anchor: '3 选 1 再 3 · 先发散骨架再细化',
        detail: '跑 reference-to-design 先看 3 套互斥方向，选定 1 套后再出 3 个细节变体收敛定稿。',
      },
      {
        index: '07',
        anchor: '0 抄皮 · 学骨不抄原站主体',
        detail: '只借参考图的比例、光影与留白节奏，业务主题、文案内容与摄影素材必须全部换新。',
      },
      {
        index: '08',
        anchor: '85 分门禁 · 交付前跑机械质检',
        detail: '完稿跑 taste_score.py 检查反 AI 味、动效克制、组件一致与对比度，低分项逐条清零。',
      },
      {
        index: '09',
        anchor: '1 次替换 · 清空示例图换自家库',
        detail: 'taste-vault 自带 46 份示例仅作演示，正式建库时清空原图并替换为自有资产与路径。',
      },
      {
        index: '10',
        anchor: '1 个焦点 · 首屏拒绝信息过载',
        detail: '每屏只保一个视觉主角与明确操作按钮，禁用图片叠碎角标、装饰圆点与多层线框嵌套。',
      },
    ],
    antiPatternWarning:
      '忌把 20 张风格迥异的截图一次性丢给 AI 拼成大杂烩；须先按合集归类，每次只选 2–3 张同家族参考并落盘 style-lock.md。',
    skillTemplate: {
      name: 'taste-archive-guard',
      description:
        '个人审美档案护栏（参考图转客观词典、真实像素取色、对比度矩阵门禁、本地风格锁与跨项目偏好沉淀）',
      rules: [
        '客观词汇替代空泛形容（底色、字阶、留白比例与网格结构，禁用“高级、大气”空词）',
        '严禁清单写进首条规则（禁止蓝紫霓虹渐变、等宽三连特性卡、图片叠碎角标与无意义发光阴影）',
        '色板先算对比度再上屏（不达标浅色仅用于细线或装饰面）',
        '项目风格写入本地锁文件（style-lock.md，新会话先读锁文件再写页面）',
        '改稿偏好沉淀进决策日志（decisions.log 记录保留或否决原因）',
        '学骨架不复制原站素材（业务主体、文案数据与摄影图片按当前需求重建）',
        '核心页面先三选一再精修（高权重页面先出 3 套差异化方向再打磨）',
        '交付前执行机械清零扫描（检查破折号滥用、低对比度灰字、多余边框与减弱动效适配）',
      ],
      markdownContent: TASTE_ARCHIVE_GUARD_MARKDOWN,
    },
    prompts: [
      {
        id: 'prompt-1',
        title: 'Prompt 01 · 参考图建档',
        scenario: '从 2–3 张同家族参考截图提炼客观词典、House DNA 与组合简报',
        promptText:
          '按 taste-archive-guard 规范并参考 taste-vault 结构，读取我给你的这 3 张灵感截图，先输出：① 客观设计词典（底面、字重、留白、网格）；② 5 条坚持项与 5 条严禁项；③ 一段可直接用于新项目的组合设计简报。｛粘贴 2 到 3 张参考截图路径与目标行业说明｝',
      },
      {
        id: 'prompt-2',
        title: 'Prompt 02 · 锁风格出稿',
        scenario: '基于组合简报生成对比度合法色板、落盘 style-lock 并执行反 AI 味自检',
        promptText:
          '调用 tastemaker 工作流，基于刚才定好的组合简报与参考图生成本项目专属色板，先跑对比度矩阵列出合法承字组合并写入 .tastemaker/style-lock.md，再据此写出完整首屏代码并在完稿后执行机械反 AI 味自检。｛粘贴产品名称、核心卖点与真实图文素材｝',
      },
    ],
  },

  curatedTools: {
    eyebrow: '02 / CURATED TOOLS',
    badge: '17 项精选外链',
    title: 'Vibe Coding 工具与设计灵感库',
    intro:
      '长期筛选并实战验证的 5 款 Vibe Coding 效率神器与 12 座高质量网页/组件灵感库，全量支持一键直达。',
    items: [
      // 分组一 · Vibe Coding 设计师工具合辑（5 项）
      {
        id: '21st-dev',
        name: '21st.dev',
        category: 'vibe-coding',
        tag: '前端组件 · Prompt 复用',
        description:
          '提供超多精美的前端组件与流畅交互动画，点击复制 Prompt 粘贴到 AI 对话框即可直接使用。',
        url: 'https://21st.dev/community/components',
      },
      {
        id: 'unicorn-studio',
        name: 'Unicorn Studio',
        category: 'vibe-coding',
        tag: 'GPU 特效 · 无代码导出',
        description:
          '无需写代码即可做出丝滑流畅的 GPU 级网页特效，一键导出即可让 AI 接入项目。',
        url: 'https://www.unicorn.studio/',
      },
      {
        id: 'agentation',
        name: 'Agentation',
        category: 'vibe-coding',
        tag: '网页标注 · AI 上下文',
        description:
          '直接在网页上标注需要调整的元素，自动转化为 AI 可直接理解和执行的结构化代码上下文，实现精细化调整。',
        url: 'https://agentation.dev/',
      },
      {
        id: 'axiom',
        name: 'Axiom',
        category: 'vibe-coding',
        tag: 'iOS 专家 · 全流程编码',
        description:
          '让 AI 化身 iOS 开发专家，覆盖设计、开发到调试全流程，输出符合 Apple 高标准、安全、高性能且易维护的生产级代码。',
        url: 'https://charleswiltgen.github.io/Axiom/',
      },
      {
        id: 'apple-docs-mcp',
        name: 'Apple Docs MCP',
        category: 'vibe-coding',
        tag: 'MCP 服务 · 官方文档',
        description:
          '配合 AI 工具链自动检索 Apple 最新开发文档，解决日常开发软件中 90% 的文档查阅问题。',
        url: 'https://github.com/kimsungwhee/apple-docs-mcp',
      },

      // 分组二 · Good Case 精选设计灵感与案例库（12 项）
      {
        id: 'lander-blocks',
        name: 'Lander Blocks',
        category: 'good-case',
        description: '网站区块与落地页模块化设计灵感',
        url: 'https://blocks.lander.studio/?category=website',
      },
      {
        id: 'recent-design',
        name: 'Recent Design',
        category: 'good-case',
        description: '前沿网页与数字产品设计精选流',
        url: 'https://recent.design/',
      },
      {
        id: 'motionsites',
        name: 'MotionSites',
        category: 'good-case',
        description: '高质量动效与交互型网站案例库',
        url: 'https://motionsites.ai/',
      },
      {
        id: 'curated-design',
        name: 'curated.design',
        category: 'good-case',
        description: '精选网页设计灵感库',
        url: 'https://curated.design/',
      },
      {
        id: 'landing-love',
        name: 'landing.love',
        category: 'good-case',
        description: '落地页案例',
        url: 'https://landing.love/',
      },
      {
        id: 'saaspo',
        name: 'saaspo.com',
        category: 'good-case',
        description: 'SaaS 官网合集',
        url: 'https://saaspo.com/',
      },
      {
        id: 'navbar-gallery',
        name: 'navbar.gallery',
        category: 'good-case',
        description: '导航栏灵感',
        url: 'https://navbar.gallery/',
      },
      {
        id: 'cta-gallery',
        name: 'cta.gallery',
        category: 'good-case',
        description: '行动召唤区设计',
        url: 'https://cta.gallery/',
      },
      {
        id: 'mobbin',
        name: 'mobbin.com',
        category: 'good-case',
        description: '移动端 UI 截图库',
        url: 'https://mobbin.com/',
      },
      {
        id: 'rebrand-gallery',
        name: 'rebrand.gallery',
        category: 'good-case',
        description: '品牌重塑案例',
        url: 'https://rebrand.gallery/',
      },
      {
        id: 'hugeicons',
        name: 'hugeicons.com',
        category: 'good-case',
        description: '4000+ outline/duotone 图标',
        url: 'https://hugeicons.com/',
      },
      {
        id: 'component-gallery',
        name: 'component.gallery',
        category: 'good-case',
        description: '组件与设计系统合集',
        url: 'https://component.gallery/',
      },
    ],
  },
};
