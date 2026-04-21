import { useEffect, useMemo, useState } from "react";
import "./App.css";

const COURSES = [
  {
    id: 1,
    courseName: "高等数学",
    teacherName: "张伟老师",
    department: "软件工程系",
    avatar:
      "https://api.dicebear.com/7.x/personas/svg?seed=calculus&backgroundColor=b6e3f4",
    description:
      "面向低年级工科学生的数学基础课，覆盖极限、导数、积分、级数与常微分方程。课程节奏稳定，适合想打牢推导能力和后续算法课程基础的同学。",
    tags: ["基础必修", "推导清晰", "作业量中高"],
  },
  {
    id: 2,
    courseName: "食品微生物学",
    teacherName: "李梅老师",
    department: "食品工程系",
    avatar:
      "https://api.dicebear.com/7.x/personas/svg?seed=microbiology&backgroundColor=ffd5dc",
    description:
      "围绕食品发酵、腐败控制和微生物检测展开，实验案例较多。适合对食品安全、发酵工艺和质量控制感兴趣的同学选修或深入学习。",
    tags: ["实验较多", "案例丰富", "食品安全"],
  },
  {
    id: 3,
    courseName: "线性代数",
    teacherName: "王建国老师",
    department: "软件工程系",
    avatar:
      "https://api.dicebear.com/7.x/personas/svg?seed=linear&backgroundColor=c0aede",
    description:
      "从矩阵、向量空间到特征值分解，强调几何直觉和工程应用。对机器学习、图形学、数值计算方向都有直接帮助。",
    tags: ["概念抽象", "例题扎实", "考试偏综合"],
  },
  {
    id: 4,
    courseName: "计算机网络",
    teacherName: "陈晓燕老师",
    department: "软件工程系",
    avatar:
      "https://api.dicebear.com/7.x/personas/svg?seed=network&backgroundColor=d1f4cc",
    description:
      "系统讲解 TCP/IP、HTTP、路由、DNS 和网络安全基础。课堂会结合抓包、服务部署和真实企业网络案例，适合准备后端、运维和安全方向的同学。",
    tags: ["实战导向", "抓包实验", "PPT清楚"],
  },
  {
    id: 5,
    courseName: "数据结构",
    teacherName: "刘洋老师",
    department: "软件工程系",
    avatar:
      "https://api.dicebear.com/7.x/personas/svg?seed=datastructure&backgroundColor=ffeaa7",
    description:
      "覆盖线性表、栈队列、树、图、排序和查找，配套编程训练较密集。适合想提升代码能力、备战竞赛或准备技术面试的同学。",
    tags: ["代码训练", "节奏偏快", "面试友好"],
  },
  {
    id: 6,
    courseName: "食品工艺学",
    teacherName: "赵静老师",
    department: "食品工程系",
    avatar:
      "https://api.dicebear.com/7.x/personas/svg?seed=foodtech&backgroundColor=fab1a0",
    description:
      "聚焦食品加工、保藏、配方设计和生产流程控制，理论与工厂案例结合紧密。适合未来希望进入食品研发、生产管理或质量岗位的同学。",
    tags: ["工艺流程", "案例教学", "应用性强"],
  },
];

const DEPARTMENTS = ["全部", "软件工程系", "食品工程系"];
const STORAGE_KEY = "course_reference_site_v1";
const LEGACY_STORAGE_KEY = "teacher_platform_v1";
const VISITOR_STORAGE_KEY = "course_reference_visitor_v1";
const COMMENT_LOG_STORAGE_KEY = "course_reference_comment_log_v1";
const ADMIN_ROUTE = "/admin";
const ADMIN_PASSWORD = "course-admin";
const COMMENT_COOLDOWN = 30 * 1000;
const DAILY_COURSE_COMMENT_LIMIT = 3;
const VIOLATION_WINDOW = 5 * 60 * 1000;
const VIOLATION_TRIGGER_COUNT = 3;
const EXTRA_COOLDOWN = 60 * 1000;
const RATING_LABELS = ["", "很不推荐", "不太推荐", "一般", "值得选", "强烈推荐"];

const NICKNAME_PREFIXES = ["理工小名", "选课小友", "匿名课代表", "校园观察员", "早八幸存者"];

const TAG_DICTIONARY = [
  { label: "讲解清晰", keywords: ["讲解清晰", "讲得清楚", "讲得很清楚", "解释清楚", "推导清晰"] },
  { label: "作业多", keywords: ["作业多", "作业量大", "作业不少", "题量大", "每周作业"] },
  { label: "给分高", keywords: ["给分高", "给分友好", "分数高", "不压分", "给分不错"] },
  { label: "点名频繁", keywords: ["点名频繁", "经常点名", "每节点名", "点名多", "查到课"] },
  { label: "实用性强", keywords: ["实用性强", "很实用", "马上能用", "应用性强", "真实项目"] },
  { label: "节奏快", keywords: ["节奏快", "讲得快", "速度快", "进度快", "跟不上"] },
  { label: "答疑认真", keywords: ["答疑认真", "答疑耐心", "课后答疑", "回复认真", "愿意答疑"] },
  { label: "考试难", keywords: ["考试难", "考题难", "试卷难", "题目偏难", "期末难"] },
  { label: "PPT详细", keywords: ["PPT详细", "PPT清楚", "PPT好看", "课件详细", "课件清楚"] },
  { label: "互动多", keywords: ["互动多", "课堂互动", "提问多", "讨论多", "氛围活跃"] },
];

function createComment(id, nick, text, rating, date, visitorId = "seed") {
  return {
    id,
    nick,
    text,
    rating,
    visitorId,
    time: new Date(date).getTime(),
  };
}

function getRatingValue(rating) {
  return typeof rating === "number" ? rating : Number(rating?.value);
}

function normalizeRatings(ratings = [], courseId) {
  return ratings
    .map((rating, index) => {
      if (typeof rating === "number") {
        return {
          value: rating,
          visitorId: `seed-rating-${courseId}-${index}`,
          time: 0,
        };
      }

      return {
        value: Number(rating?.value ?? rating?.rating ?? rating?.score),
        visitorId: rating?.visitorId || `legacy-rating-${courseId}-${index}`,
        time: Number(rating?.time) || 0,
      };
    })
    .filter((rating) => rating.value >= 1 && rating.value <= 5);
}

const SAMPLE_ACTIVITY = {
  1: {
    ratings: [5, 4, 5, 4],
    likes: [1712505600000, 1712678400000, 1713024000000, 1713196800000],
    comments: [
      createComment(
        "seed-1-1",
        "理工小名2048",
        "张老师讲解清晰，课后复盘笔记会非常有用。作业多但确实能把基础打牢。",
        5,
        "2026-03-12"
      ),
      createComment(
        "seed-1-2",
        "早八幸存者4217",
        "推导清晰，考试难度中等，适合愿意跟着节奏练题的同学。",
        4,
        "2026-04-02"
      ),
    ],
  },
  2: {
    ratings: [4, 5, 4],
    likes: [1712246400000, 1712937600000],
    comments: [
      createComment(
        "seed-2-1",
        "食品工程大二",
        "实验环节互动多，老师会把检测指标和真实生产场景联系起来，实用性强。",
        5,
        "2026-03-18"
      ),
    ],
  },
  3: {
    ratings: [4, 4, 5, 3],
    likes: [1712160000000, 1712419200000, 1713283200000],
    comments: [
      createComment(
        "seed-3-1",
        "准备学机器学习",
        "几何解释很救命，讲解清晰，期末考试难，建议早点刷题。",
        4,
        "2026-03-26"
      ),
    ],
  },
  4: {
    ratings: [5, 5, 4, 5, 4],
    likes: [1712073600000, 1712160000000, 1712332800000, 1712592000000, 1713110400000],
    comments: [
      createComment(
        "seed-4-1",
        "后端方向",
        "抓包实验和 HTTP 部分讲得很清楚，实用性强，项目里马上能用上。",
        5,
        "2026-04-01"
      ),
      createComment(
        "seed-4-2",
        "校园观察员7302",
        "PPT详细，课堂互动多，希望后面能增加 CDN 和网关的内容。",
        4,
        "2026-04-08"
      ),
    ],
  },
  5: {
    ratings: [5, 4, 5, 5, 4, 5],
    likes: [1711814400000, 1711900800000, 1712246400000, 1712764800000],
    comments: [
      createComment(
        "seed-5-1",
        "刷题人",
        "节奏快，但每周代码题很适合逼自己练起来。老师答疑认真，考试难。",
        5,
        "2026-03-30"
      ),
    ],
  },
  6: {
    ratings: [4, 4, 5],
    likes: [1712505600000, 1713024000000],
    comments: [
      createComment(
        "seed-6-1",
        "食品研发方向",
        "案例来自真实工厂流程，实用性强，PPT详细，适合想了解生产线的同学。",
        4,
        "2026-04-05"
      ),
    ],
  },
};

function buildInitialData() {
  const initial = {};

  COURSES.forEach((course) => {
    const sample = SAMPLE_ACTIVITY[course.id] || {};
    initial[course.id] = {
      ratings: normalizeRatings(sample.ratings || [], course.id),
      likes: [...(sample.likes || [])],
      comments: (sample.comments || []).map((comment) => ({ ...comment })),
    };
  });

  return initial;
}

function normalizeComments(comments = []) {
  return comments
    .filter((comment) => comment && typeof comment === "object")
    .filter((comment) => comment.status !== "rejected")
    .map((comment, index) => ({
      id: comment.id || `legacy-${comment.time || Date.now()}-${index}`,
      nick: comment.nick || "匿名同学",
      text: comment.text || "",
      rating: Number(comment.rating) || 0,
      visitorId: comment.visitorId || "legacy",
      time: Number(comment.time) || Date.now(),
    }))
    .filter((comment) => comment.text.trim());
}

function normalizeStoredData(stored, initial) {
  if (!stored || typeof stored !== "object") return initial;

  const next = {};

  COURSES.forEach((course) => {
    const item = stored[course.id] || {};
    next[course.id] = {
      ratings: Array.isArray(item.ratings)
        ? normalizeRatings(item.ratings, course.id)
        : initial[course.id].ratings,
      likes: Array.isArray(item.likes) ? item.likes : initial[course.id].likes,
      comments: Array.isArray(item.comments)
        ? normalizeComments(item.comments)
        : initial[course.id].comments,
    };
  });

  return next;
}

function generateVisitorId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `visitor-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function generateNickname() {
  const prefix = NICKNAME_PREFIXES[Math.floor(Math.random() * NICKNAME_PREFIXES.length)];
  return `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
}

function getOrCreateVisitor() {
  try {
    const saved = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.visitorId && parsed?.nickname) return parsed;
    }
  } catch (error) {
    // Ignore broken local identity and recreate below.
  }

  const visitor = {
    visitorId: generateVisitorId(),
    nickname: generateNickname(),
    createdAt: Date.now(),
  };

  localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(visitor));
  return visitor;
}

function readCommentLog() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COMMENT_LOG_STORAGE_KEY) || "{}");
    return {
      lastSubmittedAt: Number(parsed.lastSubmittedAt) || 0,
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      violations: Array.isArray(parsed.violations) ? parsed.violations : [],
      blockedUntil: Number(parsed.blockedUntil) || 0,
    };
  } catch (error) {
    return { lastSubmittedAt: 0, entries: [], violations: [], blockedUntil: 0 };
  }
}

function saveCommentLog(log) {
  localStorage.setItem(COMMENT_LOG_STORAGE_KEY, JSON.stringify(log));
}

function recordRiskViolation(log, now) {
  const violations = [...(log.violations || []).filter((time) => now - time < VIOLATION_WINDOW), now];
  const blockedUntil =
    violations.length >= VIOLATION_TRIGGER_COUNT ? now + EXTRA_COOLDOWN : log.blockedUntil || 0;
  const nextLog = { ...log, violations, blockedUntil };

  saveCommentLog(nextLog);
  return nextLog;
}

function isSameLocalDay(a, b) {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

function buildTagStats(comments) {
  const stats = TAG_DICTIONARY.map((item, index) => ({
    label: item.label,
    count: 0,
    index,
  }));

  comments.forEach((comment) => {
    const text = comment.text || "";
    TAG_DICTIONARY.forEach((item, index) => {
      if (item.keywords.some((keyword) => text.includes(keyword))) {
        stats[index].count += 1;
      }
    });
  });

  return stats
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.index - b.index)
    .slice(0, 3);
}

function StarRating({ value, onChange, readonly = false, size = "md" }) {
  const [hover, setHover] = useState(0);
  const displayValue = hover || value;

  return (
    <div className={`star-rating star-rating--${size}`} aria-label={`${value} 星`}>
      {[1, 2, 3, 4, 5].map((star) =>
        readonly ? (
          <span
            key={star}
            className={star <= displayValue ? "star star--active star--readonly" : "star star--readonly"}
            aria-hidden="true"
          >
            ★
          </span>
        ) : (
          <button
            type="button"
            key={star}
            className={star <= displayValue ? "star star--active" : "star"}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            aria-label={`选择 ${star} 星`}
          >
            ★
          </button>
        )
      )}
    </div>
  );
}

function TagBadge({ tag, count }) {
  return (
    <span className="tag-badge">
      {tag}
      {count > 0 && <span className="tag-badge__count">{count}</span>}
    </span>
  );
}

function AutoTagRow({ tags }) {
  if (tags.length === 0) {
    return <div className="tag-empty">等待评论生成标签</div>;
  }

  return (
    <div className="tag-row">
      {tags.map((tag) => (
        <TagBadge key={tag.label} tag={tag.label} count={tag.count} />
      ))}
    </div>
  );
}

function CourseCard({
  course,
  avg,
  likes,
  commentCount,
  heat,
  ratingCount,
  hasLiked,
  autoTags,
  onOpen,
  onLike,
}) {
  return (
    <article className="course-card" onClick={onOpen}>
      <div className="course-card__media">
        <img src={course.avatar} alt={course.courseName} />
        <span className="department-chip">{course.department}</span>
      </div>

      <div className="course-card__body">
        <div className="course-card__title-row">
          <div>
            <h3>{course.courseName}</h3>
            <p>{course.teacherName}</p>
          </div>
          <div className="score-block">
            <strong>{avg > 0 ? avg.toFixed(1) : "暂无"}</strong>
            <span>评分</span>
          </div>
        </div>

        <p className="course-card__desc">{course.description}</p>

        <AutoTagRow tags={autoTags} />

        <div className="course-card__meta">
          <span>{ratingCount} 人评分</span>
          <span>{commentCount} 条评价</span>
          <span>热度 {heat}</span>
        </div>

        <div className="course-card__footer">
          <StarRating value={Math.round(avg)} readonly size="sm" />
          <button
            type="button"
            className={hasLiked ? "like-button like-button--active" : "like-button"}
            onClick={(event) => {
              event.stopPropagation();
              onLike();
            }}
          >
            <span aria-hidden="true">♥</span>
            {likes}
          </button>
        </div>
      </div>
    </article>
  );
}

function CourseDetailModal({
  course,
  activity,
  avg,
  likes,
  comments,
  autoTags,
  visitor,
  hasLiked,
  hasRated,
  userRating,
  ratingInput,
  commentInput,
  submitMsg,
  onClose,
  onLike,
  onRatingChange,
  onCommentChange,
  onSubmit,
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="course-modal" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭详情">
          ×
        </button>

        <div className="course-modal__header">
          <img src={course.avatar} alt={course.courseName} />
          <div>
            <span className="department-chip department-chip--soft">{course.department}</span>
            <h2>{course.courseName}</h2>
            <p>{course.teacherName}</p>
          </div>
        </div>

        <div className="detail-stats">
          <div>
            <strong>{avg > 0 ? avg.toFixed(1) : "暂无"}</strong>
            <span>课程评分</span>
          </div>
          <div>
            <strong>{activity.ratings.length}</strong>
            <span>评分人数</span>
          </div>
          <div>
            <strong>{likes}</strong>
            <span>同学推荐</span>
          </div>
          <div>
            <strong>{comments.length}</strong>
            <span>匿名评价</span>
          </div>
        </div>

        <p className="detail-description">{course.description}</p>

        <div className="modal-tags">
          <span className="tag-caption">评论高频标签</span>
          <AutoTagRow tags={autoTags} />
        </div>

        <button
          type="button"
          className={hasLiked ? "primary-action primary-action--liked" : "primary-action"}
          onClick={onLike}
        >
          <span aria-hidden="true">♥</span>
          {hasLiked ? "已推荐这门课" : "推荐这门课"}
        </button>

        <div className="review-box">
          <div className="section-heading">
            <h3>匿名发布课程评价</h3>
            <span>将显示为 {visitor?.nickname || "匿名同学"}</span>
          </div>

          <div className="anonymous-note">
            <strong>{visitor?.nickname || "匿名同学"}</strong>
            <span>本设备自动生成昵称，不需要登录。</span>
          </div>

          <StarRating
            value={hasRated ? userRating : ratingInput}
            onChange={onRatingChange}
            readonly={hasRated}
            size="lg"
          />
          <p className="rating-helper">
            {hasRated
              ? `你已给这门课评过 ${userRating} 星，后续评论不会重复计分。`
              : RATING_LABELS[ratingInput] || "选择你的推荐程度"}
          </p>

          <div className="review-grid">
            <textarea
              value={commentInput}
              onChange={(event) => onCommentChange(event.target.value)}
              placeholder="至少写 1 个字。可以提到：讲解清晰、作业多、给分高、点名频繁、实用性强、节奏快、答疑认真、考试难、PPT详细、互动多"
              rows={4}
            />
          </div>

          <p className="comment-policy">
            同一设备 30 秒内不能连续发评论；同一课程每天最多 3 条；完全相同内容不能重复提交。
          </p>

          <div className="submit-row">
            <button type="button" className="submit-button" onClick={onSubmit}>
              直接发布
            </button>
            {submitMsg && <span className="submit-message">{submitMsg}</span>}
          </div>
        </div>

        <div className="comment-list">
          <div className="section-heading">
            <h3>匿名评价</h3>
            <span>评论提交后直接展示</span>
          </div>

          {comments.length === 0 ? (
            <div className="empty-state empty-state--compact">暂无评价，来写第一条吧。</div>
          ) : (
            comments.map((comment) => (
              <article className="comment-item" key={comment.id}>
                <div className="comment-item__head">
                  <strong>{comment.nick}</strong>
                  <StarRating value={comment.rating} readonly size="xs" />
                  <time>{new Date(comment.time).toLocaleDateString("zh-CN")}</time>
                </div>
                <p>{comment.text}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function AdminPanel({ comments, onDelete }) {
  return (
    <main className="page-shell admin-shell">
      <section className="admin-hero">
        <div>
          <span className="eyebrow">管理员后台</span>
          <h1>评论管理台</h1>
          <p>匿名评价默认直接发布。管理员可以删除不合适的评论，删除后前台不再展示。</p>
        </div>
        <div className="admin-counter">
          <strong>{comments.length}</strong>
          <span>当前评论</span>
        </div>
      </section>

      <section className="admin-section">
        <div className="section-heading">
          <h2>全部评论</h2>
          <span>{comments.length} 条</span>
        </div>

        {comments.length === 0 ? (
          <div className="empty-state">当前没有评论。</div>
        ) : (
          <div className="admin-list">
            {comments.map(({ course, comment }) => (
              <article className="admin-comment" key={comment.id}>
                <div>
                  <span className="status-pill status-pill--published">已发布</span>
                  <h3>{course.courseName}</h3>
                  <p>
                    {course.teacherName} · {course.department}
                  </p>
                </div>

                <div className="admin-comment__body">
                  <div className="comment-item__head">
                    <strong>{comment.nick}</strong>
                    <StarRating value={comment.rating} readonly size="xs" />
                    <time>{new Date(comment.time).toLocaleString("zh-CN")}</time>
                  </div>
                  <p>{comment.text}</p>
                </div>

                <div className="admin-actions">
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(course.id, comment.id)}
                  >
                    删除
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function AdminGate({ password, error, onPasswordChange, onSubmit, onBackHome }) {
  return (
    <main className="page-shell admin-shell">
      <section className="admin-gate">
        <form className="admin-gate__card" onSubmit={onSubmit}>
          <span className="eyebrow">Hidden Admin</span>
          <h1>管理员口令</h1>
          <p>后台入口已隐藏，仅通过指定路径访问。请输入口令后管理评论。</p>

          <input
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            placeholder="请输入管理员口令"
            autoFocus
          />

          {error && <span className="admin-gate__error">{error}</span>}

          <div className="admin-gate__actions">
            <button type="submit" className="submit-button">
              进入后台
            </button>
            <button type="button" className="ghost-button" onClick={onBackHome}>
              返回首页
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default function App() {
  const [data, setData] = useState({});
  const [visitor, setVisitor] = useState(null);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(() =>
    window.location.pathname === ADMIN_ROUTE ? "admin" : "home"
  );
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [commentInput, setCommentInput] = useState("");
  const [ratingInput, setRatingInput] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitMsg, setSubmitMsg] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("全部");
  const [sortBy, setSortBy] = useState("rating");

  useEffect(() => {
    const initial = buildInitialData();

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : legacy ? JSON.parse(legacy) : null;
      const normalized = normalizeStoredData(parsed, initial);

      setData(normalized);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      setVisitor(getOrCreateVisitor());
    } catch (error) {
      setData(initial);
      setVisitor(getOrCreateVisitor());
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setPage(window.location.pathname === ADMIN_ROUTE ? "admin" : "home");
    };

    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  const saveData = (newData) => {
    setData(newData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  };

  const getActivity = (id) =>
    data[id] || {
      ratings: [],
      likes: [],
      comments: [],
    };

  const getAvg = (id) => {
    const ratings = getActivity(id).ratings;
    if (ratings.length === 0) return 0;
    return ratings.reduce((sum, rating) => sum + getRatingValue(rating), 0) / ratings.length;
  };

  const getVisitorRating = (id) => {
    if (!visitor) return 0;

    const rating = getActivity(id).ratings.find(
      (item) => typeof item === "object" && item?.visitorId === visitor.visitorId
    );

    return rating ? getRatingValue(rating) : 0;
  };

  const hasRatedCourse = (id) => getVisitorRating(id) > 0;

  const getLikes = (id) => getActivity(id).likes.length;

  const getVisibleComments = (id) =>
    getActivity(id)
      .comments.slice()
      .sort((a, b) => b.time - a.time);

  const getCourseTags = (id) => buildTagStats(getVisibleComments(id));

  const getHeat = (id) =>
    getLikes(id) * 2 + getVisibleComments(id).length * 3 + getActivity(id).ratings.length;

  const handleLike = (id) => {
    const sessionKey = `course_liked_${id}`;
    if (sessionStorage.getItem(sessionKey)) return;

    sessionStorage.setItem(sessionKey, "1");

    saveData({
      ...data,
      [id]: {
        ...getActivity(id),
        likes: [...getActivity(id).likes, Date.now()],
      },
    });
  };

  const hasLiked = (id) => Boolean(sessionStorage.getItem(`course_liked_${id}`));

  const openCourse = (id) => {
    setSelected(id);
    setRatingInput(0);
    setCommentInput("");
    setSubmitMsg("");
  };

  const handleSubmit = (courseId) => {
    if (!visitor) return;

    const text = commentInput.trim();
    const now = Date.now();
    const current = getActivity(courseId);
    const log = readCommentLog();
    const alreadyRated = hasRatedCourse(courseId);
    const commentRating = alreadyRated ? getVisitorRating(courseId) : ratingInput;

    const blockSubmit = (message) => {
      const nextLog = recordRiskViolation(log, now);
      const cooldownSeconds =
        nextLog.blockedUntil > now ? Math.ceil((nextLog.blockedUntil - now) / 1000) : 0;

      setSubmitMsg(
        cooldownSeconds > 0 ? `${message} 已临时冷却 ${cooldownSeconds} 秒。` : message
      );
    };

    if (log.blockedUntil > now) {
      const seconds = Math.ceil((log.blockedUntil - now) / 1000);
      setSubmitMsg(`触发风控次数较多，请 ${seconds} 秒后再试。`);
      return;
    }

    if (!alreadyRated && !ratingInput) {
      setSubmitMsg("请先选择星级。");
      return;
    }

    if (!text) {
      blockSubmit("纯空白评论不能提交。");
      return;
    }

    if (now - log.lastSubmittedAt < COMMENT_COOLDOWN) {
      const seconds = Math.ceil((COMMENT_COOLDOWN - (now - log.lastSubmittedAt)) / 1000);
      blockSubmit(`提交太快了，请 ${seconds} 秒后再试。`);
      return;
    }

    const isDuplicate = log.entries.some(
      (entry) => Number(entry.courseId) === Number(courseId) && entry.text === text
    );

    if (
      isDuplicate ||
      current.comments.some(
        (comment) => comment.visitorId === visitor.visitorId && comment.text === text
      )
    ) {
      blockSubmit("同一课程下不能重复提交完全相同的评论。");
      return;
    }

    const todayCount = log.entries.filter(
      (entry) => Number(entry.courseId) === Number(courseId) && isSameLocalDay(entry.time, now)
    ).length;

    if (todayCount >= DAILY_COURSE_COMMENT_LIMIT) {
      blockSubmit("同一课程每天最多提交 3 条评论，明天再来补充吧。");
      return;
    }

    const newComment = {
      id: `comment-${courseId}-${now}`,
      nick: visitor.nickname,
      text,
      rating: commentRating,
      visitorId: visitor.visitorId,
      time: now,
    };

    saveData({
      ...data,
      [courseId]: {
        ...current,
        ratings: alreadyRated
          ? current.ratings
          : [
              ...current.ratings,
              {
                value: ratingInput,
                visitorId: visitor.visitorId,
                time: now,
              },
            ],
        comments: [...current.comments, newComment],
      },
    });

    saveCommentLog({
      lastSubmittedAt: now,
      entries: [
        ...log.entries,
        {
          courseId,
          text,
          time: now,
        },
      ].slice(-120),
      violations: (log.violations || []).filter((time) => now - time < VIOLATION_WINDOW),
      blockedUntil: 0,
    });

    setCommentInput("");
    setRatingInput(0);
    setSubmitMsg(text.length < 6 ? "已匿名发布，建议下次写得更具体。" : "已匿名发布。");

    setTimeout(() => {
      setSubmitMsg("");
    }, 3000);
  };

  const handleDeleteComment = (courseId, commentId) => {
    const current = getActivity(courseId);

    saveData({
      ...data,
      [courseId]: {
        ...current,
        comments: current.comments.filter((comment) => comment.id !== commentId),
      },
    });
  };

  const goHome = () => {
    setPage("home");
    setSelected(null);
    setAdminPassword("");
    setAdminError("");

    if (window.location.pathname === ADMIN_ROUTE) {
      window.history.pushState({}, "", "/");
    }
  };

  const handleAdminPasswordSubmit = (event) => {
    event.preventDefault();

    if (adminPassword === ADMIN_PASSWORD) {
      setAdminAuthed(true);
      setAdminError("");
      return;
    }

    setAdminError("口令不正确。");
  };

  const filteredCourses = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return COURSES.filter((course) => {
      const matchDepartment = department === "全部" || course.department === department;
      const matchKeyword =
        !keyword ||
        course.courseName.toLowerCase().includes(keyword) ||
        course.teacherName.toLowerCase().includes(keyword);

      return matchDepartment && matchKeyword;
    }).sort((a, b) => {
      if (sortBy === "rating") return getAvg(b.id) - getAvg(a.id);
      if (sortBy === "hot") return getHeat(b.id) - getHeat(a.id);
      return a.id - b.id;
    });
  }, [search, department, sortBy, data]);

  const selectedCourse = selected ? COURSES.find((course) => course.id === selected) : null;

  const allComments = useMemo(
    () =>
      COURSES.flatMap((course) =>
        (data[course.id]?.comments || []).map((comment) => ({
          course,
          comment,
        }))
      ).sort((a, b) => b.comment.time - a.comment.time),
    [data]
  );

  const totalRatings = COURSES.reduce(
    (sum, course) => sum + (data[course.id]?.ratings?.length || 0),
    0
  );

  if (loading) {
    return <div className="loading-screen">加载中...</div>;
  }

  return (
    <div className="app-shell">
      <header className="top-nav">
        <button type="button" className="brand-button" onClick={goHome}>
          <span className="brand-mark">A</span>
          <span>
            <strong>匿名课程评价站</strong>
            <small>不用登录，直接说课</small>
          </span>
        </button>

        <div className="visitor-pill" title={visitor?.visitorId}>
          <span>{visitor?.nickname || "匿名同学"}</span>
        </div>

        <nav className="nav-actions" aria-label="主导航">
          <button
            type="button"
            className={page === "home" ? "nav-link nav-link--active" : "nav-link"}
            onClick={goHome}
          >
            首页
          </button>
        </nav>
      </header>

      {page === "home" ? (
        <main className="page-shell">
          <section className="home-hero">
            <div>
              <span className="eyebrow">Anonymous Course Reviews</span>
              <h1>匿名评价课程，给下一位同学一点参考。</h1>
              <p>
                自动生成本地昵称，不需要登录。搜索课程或老师，按院系筛选，再用评分和热度找到更适合自己的课。
              </p>
            </div>

            <div className="hero-stats" aria-label="站点统计">
              <div>
                <strong>{COURSES.length}</strong>
                <span>门课程</span>
              </div>
              <div>
                <strong>{totalRatings}</strong>
                <span>次评分</span>
              </div>
              <div>
                <strong>{allComments.length}</strong>
                <span>条匿名评价</span>
              </div>
            </div>
          </section>

          <section className="filter-panel" aria-label="课程筛选">
            <label className="field field--search">
              <span>搜索</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="课程名 / 老师名"
              />
            </label>

            <label className="field">
              <span>院系</span>
              <select value={department} onChange={(event) => setDepartment(event.target.value)}>
                {DEPARTMENTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>排序</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="rating">按评分排序</option>
                <option value="hot">按热度排序</option>
                <option value="default">默认排序</option>
              </select>
            </label>

            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setSearch("");
                setDepartment("全部");
                setSortBy("rating");
              }}
            >
              重置
            </button>
          </section>

          <section className="course-section">
            <div className="section-heading">
              <h2>课程列表</h2>
              <span>共 {filteredCourses.length} 门</span>
            </div>

            {filteredCourses.length === 0 ? (
              <div className="empty-state">没有找到匹配的课程。</div>
            ) : (
              <div className="course-grid">
                {filteredCourses.map((course) => {
                  const activity = getActivity(course.id);
                  const comments = getVisibleComments(course.id);

                  return (
                    <CourseCard
                      key={course.id}
                      course={course}
                      avg={getAvg(course.id)}
                      likes={getLikes(course.id)}
                      commentCount={comments.length}
                      heat={getHeat(course.id)}
                      ratingCount={activity.ratings.length}
                      hasLiked={hasLiked(course.id)}
                      autoTags={buildTagStats(comments)}
                      onOpen={() => openCourse(course.id)}
                      onLike={() => handleLike(course.id)}
                    />
                  );
                })}
              </div>
            )}
          </section>
        </main>
      ) : adminAuthed ? (
        <AdminPanel comments={allComments} onDelete={handleDeleteComment} />
      ) : (
        <AdminGate
          password={adminPassword}
          error={adminError}
          onPasswordChange={setAdminPassword}
          onSubmit={handleAdminPasswordSubmit}
          onBackHome={goHome}
        />
      )}

      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          activity={getActivity(selectedCourse.id)}
          avg={getAvg(selectedCourse.id)}
          likes={getLikes(selectedCourse.id)}
          comments={getVisibleComments(selectedCourse.id)}
          autoTags={getCourseTags(selectedCourse.id)}
          visitor={visitor}
          hasLiked={hasLiked(selectedCourse.id)}
          hasRated={hasRatedCourse(selectedCourse.id)}
          userRating={getVisitorRating(selectedCourse.id)}
          ratingInput={ratingInput}
          commentInput={commentInput}
          submitMsg={submitMsg}
          onClose={() => setSelected(null)}
          onLike={() => handleLike(selectedCourse.id)}
          onRatingChange={setRatingInput}
          onCommentChange={setCommentInput}
          onSubmit={() => handleSubmit(selectedCourse.id)}
        />
      )}
    </div>
  );
}
