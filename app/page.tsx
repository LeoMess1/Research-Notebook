"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type SectionId = "library" | "notes" | "graph" | "archive";

type Paper = {
  id: number;
  title: string;
  authors: string;
  year: number;
  annotations: number;
  status: "reading" | "review" | "saved";
  statusLabel: string;
  tags: string[];
  summary: string;
  insight: string;
};

type Note = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: string;
};

const navItems: { id: SectionId; label: string; icon: string }[] = [
  { id: "library", label: "文献库", icon: "▤" },
  { id: "notes", label: "思路卡片", icon: "□" },
  { id: "graph", label: "主题图谱", icon: "⌘" },
  { id: "archive", label: "归档", icon: "▱" },
];

const papers: Paper[] = [
  {
    id: 1,
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    authors: "Lewis et al.",
    year: 2020,
    annotations: 8,
    status: "reading",
    statusLabel: "正在精读 · 72%",
    tags: ["RAG", "检索增强"],
    summary:
      "把参数化记忆与可检索的非参数化记忆结合，让模型能在生成时引用外部知识。",
    insight: "检索模块不只是补充事实，也改变了答案可以被追溯与验证的方式。",
  },
  {
    id: 2,
    title: "Attention Is All You Need",
    authors: "Vaswani et al.",
    year: 2017,
    annotations: 12,
    status: "review",
    statusLabel: "待回顾 · 4 处",
    tags: ["Transformer", "方法论"],
    summary:
      "以完全基于注意力的架构替代循环与卷积结构，并行建模序列中的长距离依赖。",
    insight: "结构简化带来的并行能力，和注意力本身的表达能力同样关键。",
  },
  {
    id: 3,
    title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models",
    authors: "Wei et al.",
    year: 2022,
    annotations: 5,
    status: "saved",
    statusLabel: "本周新收录",
    tags: ["推理链", "提示工程"],
    summary:
      "通过少量包含中间推理步骤的示例，引导大语言模型显式展开复杂问题的求解过程。",
    insight: "中间步骤既是推理脚手架，也是观察模型错误来源的一扇窗口。",
  },
];

const archivedPapers = [
  ["BERT: Pre-training of Deep Bidirectional Transformers", "Devlin et al. · 2018"],
  ["Dense Passage Retrieval for Open-Domain Question Answering", "Karpukhin et al. · 2020"],
  ["REALM: Retrieval-Augmented Language Model Pre-Training", "Guu et al. · 2020"],
];

const starterNotes: Note[] = [
  {
    id: "027",
    title: "把引用关系转为论证结构",
    body: "从“谁引用谁”转向“哪条证据支撑哪个判断”，让知识图谱能够解释观点形成的路径。",
    tags: ["RAG", "知识图谱", "方法论"],
    createdAt: "今天",
  },
  {
    id: "026",
    title: "检索质量可能是推理可靠性的上限",
    body: "把检索错误与生成错误分开记录，比较不同阶段对最终答案的影响。",
    tags: ["检索增强", "可解释性"],
    createdAt: "昨天",
  },
  {
    id: "025",
    title: "为每条结论保留反例入口",
    body: "笔记不只摘录支持材料，也要主动链接相反证据与尚未回答的问题。",
    tags: ["研究方法", "批判阅读"],
    createdAt: "3 天前",
  },
];

const tagOptions = ["全部", "RAG", "方法论", "推理链"];

export default function Home() {
  const [activeSection, setActiveSection] = useState<SectionId>("library");
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("全部");
  const [selectedPaper, setSelectedPaper] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>(starterNotes);
  const [draft, setDraft] = useState({ title: "", body: "", tags: "" });
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("trace-personal-notes");
      if (saved) {
        const parsed = JSON.parse(saved) as Note[];
        if (Array.isArray(parsed) && parsed.length > 0) setNotes(parsed);
      }
    } catch {
      // Keep the starter notes when storage is unavailable or invalid.
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setActiveSection("library");
        window.requestAnimationFrame(() => searchRef.current?.focus());
      }
      if (event.key === "Escape") setDialogOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredPapers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return papers.filter((paper) => {
      const matchesQuery =
        !normalized ||
        [paper.title, paper.authors, ...paper.tags]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      const matchesTag = activeTag === "全部" || paper.tags.includes(activeTag);
      return matchesQuery && matchesTag;
    });
  }, [activeTag, query]);

  const saveNotes = (nextNotes: Note[]) => {
    setNotes(nextNotes);
    try {
      window.localStorage.setItem("trace-personal-notes", JSON.stringify(nextNotes));
    } catch {
      // The note remains available for the current session.
    }
  };

  const handleAddNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) return;

    const nextNumber = String(
      Math.max(...notes.map((note) => Number(note.id) || 0), 27) + 1,
    ).padStart(3, "0");
    const nextNote: Note = {
      id: nextNumber,
      title,
      body: draft.body.trim() || "一条等待继续展开的研究思路。",
      tags: draft.tags
        .split(/[，,]/)
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 4),
      createdAt: "刚刚",
    };

    saveNotes([nextNote, ...notes]);
    setDraft({ title: "", body: "", tags: "" });
    setDialogOpen(false);
    setActiveSection("notes");
  };

  const topNote = notes[0] ?? starterNotes[0];

  return (
    <div className="site-shell">
      <aside className="sidebar">
        <button
          className="brand"
          type="button"
          onClick={() => setActiveSection("library")}
          aria-label="返回研迹首页"
        >
          <span className="brand-seal" aria-hidden="true">
            迹
          </span>
          <span className="brand-copy">
            <strong>研迹</strong>
            <small>TRACE</small>
          </span>
        </button>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="知识库导航">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeSection === item.id ? "is-active" : ""}`}
              aria-current={activeSection === item.id ? "page" : undefined}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="margin-note">
          <div className="margin-note-label">MARGIN NOTE · 07</div>
          <p>阅读不是收藏，</p>
          <p>而是重新组织问题。</p>
        </div>

        <div className="profile-block">
          <span className="profile-avatar">L</span>
          <span>
            <strong>我的研究室</strong>
            <small>个人知识库 · 本机保存</small>
          </span>
        </div>
      </aside>

      <main className="main-canvas">
        <header className="topbar">
          <span className="library-kicker">PERSONAL RESEARCH LIBRARY</span>
          <div className="topbar-actions">
            <time dateTime="2026-07-10">Friday, 10 July</time>
            <button className="primary-button" type="button" onClick={() => setDialogOpen(true)}>
              <span aria-hidden="true">＋</span> 新建笔记
            </button>
          </div>
        </header>

        {activeSection === "library" && (
          <>
            <section className="hero-section" aria-labelledby="hero-title">
              <div className="hero-copy">
                <div className="section-eyebrow">
                  <span aria-hidden="true" /> 研究工作台 · RESEARCH DESK
                </div>
                <h1 id="hero-title">
                  把读过的论文，
                  <br />
                  变成自己的知识网络
                </h1>
                <label className="search-field">
                  <span className="search-mark" aria-hidden="true">
                    ⌕
                  </span>
                  <span className="sr-only">搜索论文、作者或关键词</span>
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索论文、作者或关键词…"
                  />
                  <kbd>⌘ K</kbd>
                </label>
              </div>

              <div className="hero-side">
                <p className="handwritten-note">一点一点，留下思考的路径</p>
                <div className="stats-grid" aria-label="知识库统计">
                  <div>
                    <strong>128</strong>
                    <span>篇论文</span>
                  </div>
                  <div>
                    <strong>{Math.max(36, notes.length)}</strong>
                    <span>条笔记</span>
                  </div>
                  <div>
                    <strong>12</strong>
                    <span>条研究线索</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="workspace-grid">
              <div className="reading-panel">
                <div className="panel-heading">
                  <div>
                    <h2>本周阅读</h2>
                    <span>WEEK 28</span>
                  </div>
                  <span className="result-count" aria-live="polite">
                    展示 {filteredPapers.length} / 128
                  </span>
                </div>

                <div className="tag-filters" aria-label="按主题筛选">
                  {tagOptions.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={activeTag === tag ? "is-selected" : ""}
                      aria-pressed={activeTag === tag}
                      onClick={() => setActiveTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <div className="paper-list">
                  {filteredPapers.map((paper, index) => {
                    const expanded = selectedPaper === paper.id;
                    return (
                      <article className={`paper-item ${expanded ? "is-expanded" : ""}`} key={paper.id}>
                        <button
                          className="paper-row"
                          type="button"
                          onClick={() => setSelectedPaper(expanded ? null : paper.id)}
                          aria-expanded={expanded}
                        >
                          <span className="paper-number">{String(index + 1).padStart(2, "0")}</span>
                          <span className="paper-copy">
                            <strong>{paper.title}</strong>
                            <small>
                              {paper.authors} <i /> {paper.year} <i /> {paper.annotations} 条批注
                            </small>
                          </span>
                          <span className={`paper-status status-${paper.status}`}>{paper.statusLabel}</span>
                        </button>
                        {expanded && (
                          <div className="paper-detail">
                            <p>{paper.summary}</p>
                            <blockquote>
                              <span>我的理解</span>
                              {paper.insight}
                            </blockquote>
                            <div className="paper-tags">
                              {paper.tags.map((tag) => (
                                <span key={tag}>{tag}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                  {filteredPapers.length === 0 && (
                    <div className="empty-state">
                      <span>没有找到对应文献</span>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setActiveTag("全部");
                        }}
                      >
                        清除筛选
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <aside className="idea-panel" aria-label="置顶思路与最近连接">
                <div className="idea-heading">
                  <div>
                    <h2>思路卡</h2>
                    <span>PINNED</span>
                  </div>
                  <button type="button" onClick={() => setActiveSection("notes")}>
                    翻阅卡片 →
                  </button>
                </div>
                <article className="lined-note">
                  <span className="tape" aria-hidden="true" />
                  <div className="note-index">NOTE / {topNote.id}</div>
                  <h3>{topNote.title}</h3>
                  <p>{topNote.body}</p>
                  <div className="note-tags">
                    {topNote.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </article>

                <div className="connection-block">
                  <div className="connection-heading">
                    <h3>最近形成的连接</h3>
                    <span>3 DAYS AGO</span>
                  </div>
                  <div className="connection-flow" aria-label="检索增强连接到知识来源可追溯性">
                    <span>检索增强</span>
                    <i aria-hidden="true">→</i>
                    <span>知识来源可追溯性</span>
                  </div>
                </div>
              </aside>
            </section>
          </>
        )}

        {activeSection === "notes" && (
          <section className="subpage" aria-labelledby="notes-title">
            <div className="subpage-heading">
              <div>
                <div className="section-eyebrow"><span aria-hidden="true" /> IDEA CARDS</div>
                <h1 id="notes-title">思路卡片</h1>
                <p>把尚未成熟的判断留下来，让它们在阅读之间慢慢连接。</p>
              </div>
              <button className="outline-button" type="button" onClick={() => setDialogOpen(true)}>
                ＋ 写下新想法
              </button>
            </div>
            <div className="notes-grid">
              {notes.map((note) => (
                <article className="note-card" key={note.id}>
                  <div className="note-card-meta">
                    <span>NOTE / {note.id}</span>
                    <time>{note.createdAt}</time>
                  </div>
                  <h2>{note.title}</h2>
                  <p>{note.body}</p>
                  <div className="note-tags">
                    {note.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeSection === "graph" && (
          <section className="subpage" aria-labelledby="graph-title">
            <div className="subpage-heading compact-heading">
              <div>
                <div className="section-eyebrow"><span aria-hidden="true" /> TOPIC MAP</div>
                <h1 id="graph-title">主题图谱</h1>
                <p>从文献、方法和问题之间，看见正在形成的研究路径。</p>
              </div>
              <div className="graph-legend"><span /> 12 条活跃线索</div>
            </div>
            <div className="topic-map" role="img" aria-label="RAG、检索增强、知识图谱、可解释性、方法论和推理链之间的主题关系">
              <span className="map-line line-a" aria-hidden="true" />
              <span className="map-line line-b" aria-hidden="true" />
              <span className="map-line line-c" aria-hidden="true" />
              <span className="map-line line-d" aria-hidden="true" />
              <span className="map-line line-e" aria-hidden="true" />
              <div className="map-node node-center"><small>核心主题</small><strong>RAG</strong><span>18 篇文献</span></div>
              <div className="map-node node-a"><strong>检索增强</strong><span>8 条笔记</span></div>
              <div className="map-node node-b"><strong>知识图谱</strong><span>5 条线索</span></div>
              <div className="map-node node-c"><strong>可解释性</strong><span>7 篇文献</span></div>
              <div className="map-node node-d"><strong>方法论</strong><span>12 条批注</span></div>
              <div className="map-node node-e"><strong>推理链</strong><span>6 篇文献</span></div>
            </div>
          </section>
        )}

        {activeSection === "archive" && (
          <section className="subpage" aria-labelledby="archive-title">
            <div className="subpage-heading">
              <div>
                <div className="section-eyebrow"><span aria-hidden="true" /> ARCHIVE</div>
                <h1 id="archive-title">归档</h1>
                <p>已经完成一轮阅读的材料，仍然保留在知识网络中。</p>
              </div>
              <div className="archive-count"><strong>24</strong><span>篇已归档</span></div>
            </div>
            <div className="archive-list">
              {archivedPapers.map(([title, meta], index) => (
                <article key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><h2>{title}</h2><p>{meta}</p></div>
                  <button type="button" aria-label={`恢复 ${title}`}>恢复到文献库</button>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {dialogOpen && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={() => setDialogOpen(false)}>
          <section
            className="note-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="dialog-heading">
              <div>
                <span>NEW RESEARCH NOTE</span>
                <h2 id="dialog-title">写下一条思路</h2>
              </div>
              <button type="button" onClick={() => setDialogOpen(false)} aria-label="关闭新建笔记窗口">×</button>
            </div>
            <form onSubmit={handleAddNote}>
              <label>
                <span>标题</span>
                <input
                  autoFocus
                  required
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  placeholder="这条想法最重要的判断是什么？"
                />
              </label>
              <label>
                <span>展开记录</span>
                <textarea
                  rows={5}
                  value={draft.body}
                  onChange={(event) => setDraft({ ...draft, body: event.target.value })}
                  placeholder="证据、疑问、反例，或下一步要验证的方向…"
                />
              </label>
              <label>
                <span>标签</span>
                <input
                  value={draft.tags}
                  onChange={(event) => setDraft({ ...draft, tags: event.target.value })}
                  placeholder="用逗号分隔，如：RAG，方法论"
                />
              </label>
              <div className="dialog-footer">
                <small>笔记仅保存在当前设备</small>
                <div>
                  <button className="text-button" type="button" onClick={() => setDialogOpen(false)}>取消</button>
                  <button className="primary-button" type="submit">保存笔记</button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
