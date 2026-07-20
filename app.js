const BANK = [
  {
    id: 'j01',
    topic: 'Java 基础',
    difficulty: '简单',
    question: 'Java 中 == 和 equals() 的区别是什么？',
    answer: '== 比较的是引用地址（堆内存中的位置）。equals() 默认继承 Object 的行为（同 ==），但 String、Integer 等类重写了 equals() 来比较内容。判断内容相等用 equals()，判断是同一个对象用 ==。',
    choices: ['== 比较值，equals() 比较引用', '== 比较引用，equals() 比较内容', '两者都仅比较引用', '两者都仅比较值'],
    correct: 1
  },
  {
    id: 'j02',
    topic: 'Java 基础',
    difficulty: '简单',
    question: 'String、StringBuilder、StringBuffer 有什么区别？',
    answer: 'String 不可变，每次操作都生成新对象，适合少量字符串。StringBuilder 可变，非线程安全，性能最好，单线程优先用。StringBuffer 可变，线程安全（方法加 synchronized），多线程场景用。',
    choices: ['String 可变', 'StringBuilder 线程安全', 'StringBuffer 非线程安全', 'StringBuilder 性能最好'],
    correct: 3
  },
  {
    id: 'j03',
    topic: 'OOP',
    difficulty: '中等',
    question: '接口和抽象类有什么区别？',
    answer: '抽象类可以有构造器、普通方法、字段；接口默认方法（Java 8+）可以有实现，字段默认 public static final。一个类只能继承一个抽象类，但可以实现多个接口。抽象类用于"is-a"关系，接口用于"can-do"能力。',
    choices: ['一个类可继承多个抽象类', '接口不能有默认方法', '抽象类用于 "is-a" 关系', '接口字段默认 protected'],
    correct: 2
  },
  {
    id: 'j04',
    topic: 'OOP',
    difficulty: '中等',
    question: '重载（Overload）和重写（Override）的区别？',
    answer: '重载：同一个类中方法名相同、参数列表不同（个数/类型/顺序），与返回值无关。编译时多态。重写：子类重新定义父类方法，方法签名完全相同（含返回值，协变除外）。运行时多态，需 @Override 注解。',
    choices: ['重载是运行时多态', '重写参数列表必须不同', '重载与返回值有关', '重写是运行时多态'],
    correct: 3
  },
  {
    id: 'j05',
    topic: '集合框架',
    difficulty: '中等',
    question: 'ArrayList 和 LinkedList 的区别？',
    answer: 'ArrayList 基于动态数组，随机访问 O(1)，增删中间元素 O(n)，内存连续，缓存友好。LinkedList 基于双向链表，增删首尾 O(1)，随机访问 O(n)，内存分散，每个节点额外存储前后指针。读多用 ArrayList，写多用 LinkedList。',
    choices: ['ArrayList 随机访问 O(1)', 'LinkedList 随机访问 O(1)', 'ArrayList 内存分散', 'LinkedList 缓存更友好'],
    correct: 0
  },
  {
    id: 'j06',
    topic: '集合框架',
    difficulty: '困难',
    question: 'HashMap 的实现原理？为什么是线程不安全的？',
    answer: 'HashMap 用数组+链表+红黑树（JDK 8+）。初始容量 16，负载因子 0.75。put 时计算 key 的 hash，定位到桶，若冲突则链式或转为红黑树。线程不安全原因：put 时多线程同时 resize 会导致死循环（JDK 7）或数据丢失（JDK 8）；get 时可能读到未完成的 put。线程安全用 ConcurrentHashMap 或 Collections.synchronizedMap。',
    choices: ['JDK 8 用纯数组', '负载因子默认为 1.0', '多线程 resize 可能数据丢失', '线程安全无需额外处理'],
    correct: 2
  },
  {
    id: 'j07',
    topic: 'JVM',
    difficulty: '困难',
    question: 'JVM 内存模型（JMM）是什么？',
    answer: 'JMM 定义了线程和主内存之间的抽象关系。主内存存放所有共享变量，每个线程有本地工作内存（L1/L2 缓存抽象）。三大特性：原子性（Atomic）、可见性（Volatile）、有序性（Happens-Before）。 happens-before 规则包括：程序顺序规则、volatile 规则、锁规则、线程启动/join 规则。',
    choices: ['每个线程共享同一工作内存', '可见性由 synchronized 保证', '原子性不是 JMM 特性', '有序性与 happens-before 无关'],
    correct: 1
  },
  {
    id: 'j08',
    topic: 'JVM',
    difficulty: '困难',
    question: 'GC 垃圾回收算法和收集器有哪些？',
    answer: '算法：标记-清除（碎片化）、标记-复制（Survivor 区，年轻代）、标记-整理（老年代）。收集器：Serial（单线程）、Parallel（多线程，吞吐优先）、CMS（低延迟，已废弃）、G1（region 化，平衡）、ZGC（极低延迟，JDK 11+）、Shenandoah（低延迟，OpenJDK）。选择依据：延迟要求、吞吐量目标、堆大小。',
    choices: ['标记-清除不会产生碎片', 'G1 面向老年代收集', 'ZGC 是 JDK 11+ 的低延迟收集器', 'CMS 推荐用于新项目'],
    correct: 2
  },
  {
    id: 'j09',
    topic: '并发编程',
    difficulty: '困难',
    question: 'Synchronized 和 ReentrantLock 的区别？',
    answer: 'Synchronized：JVM 层面关键字，自动释放锁，不可中断，非公平锁，适合简单同步。ReentrantLock：API 层面，手动 lock/unlock，可中断（lockInterruptibly），可公平/非公平，支持 tryLock（超时获取），可绑定 Condition 多路通知。性能 JDK 6 后两者接近，优先用 synchronized，复杂场景用 ReentrantLock。',
    choices: ['Synchronized 可中断', 'ReentrantLock 无法设置超时', '复杂场景推荐 ReentrantLock', '两者性能差异永远很大'],
    correct: 2
  },
  {
    id: 'j10',
    topic: '并发编程',
    difficulty: '中等',
    question: 'Thread 的 start() 和 run() 有什么区别？',
    answer: 'start()：创建新线程，JVM 调用该线程的 run()，线程进入就绪状态，真正并发执行。run()：普通方法调用，在当前线程顺序执行，不创建新线程，达不到多线程效果。调用两次 start() 会抛 IllegalThreadStateException。',
    choices: ['run() 会创建新线程', 'start() 不会创建新线程', 'run() 调用两次不会抛异常', 'start() 才能真正并发执行'],
    correct: 3
  },
  {
    id: 'j11',
    topic: 'Spring',
    difficulty: '中等',
    question: 'Spring 的 IOC 和 AOP 分别是什么？',
    answer: 'IOC（控制反转）：容器创建和管理 Bean 的生命周期，通过依赖注入（构造器/Setter/字段）降低耦合。AOP（面向切面）：在不修改源代码的前提下，通过动态代理（JDK 动态代理 / CGLIB）在方法前后织入横切逻辑（日志、事务、权限）。核心概念：切面、连接点、通知、切点、引入、目标对象。',
    choices: ['IOC 面向切面编程', 'AOP 控制反转', 'IOC 降低耦合', 'AOP 无需代理'],
    correct: 2
  },
  {
    id: 'j12',
    topic: 'Spring',
    difficulty: '中等',
    question: 'Spring Boot 自动配置的原理是什么？',
    answer: '基于 @SpringBootApplication（@Configuration + @ComponentScan + @EnableAutoConfiguration）。@EnableAutoConfiguration 通过 spring.factories 加载 AutoConfigurationImportSelector，按条件注解（@ConditionalOnClass、@ConditionalOnMissingBean、@ConditionalOnProperty 等）决定是否配置。可通过 spring.autoconfigure.exclude 排除。',
    choices: ['只扫描当前包', 'spring.factories 不重要', '条件注解控制配置加载', '无法排除自动配置'],
    correct: 2
  },
  {
    id: 'j13',
    topic: 'MySQL',
    difficulty: '中等',
    question: '事务的 ACID 特性是什么？',
    answer: 'A（原子性）：事务是不可分割的最小单元，全部成功或全部失败，undo log 回滚。C（一致性）：事务前后数据完整性约束不变（约束、触发器、级联）。I（隔离性）：并发事务相互隔离，MVCC + 锁实现。D（持久性）：事务提交后永久生效，redo log 保证。InnoDB 默认隔离级别是 REPEATABLE READ，通过 MVCC + 临键锁解决幻读。',
    choices: ['A 表示可用性', 'C 表示一致性', 'I 表示隔离性', 'D 表示持久性'],
    correct: 3
  },
  {
    id: 'j14',
    topic: 'MySQL',
    difficulty: '困难',
    question: 'MySQL 索引的原理和优化策略？',
    answer: 'InnoDB 用 B+树索引（聚簇索引 + 二级索引）。聚簇索引叶子存完整行，二级索引叶子存主键（回表）。优化：1) 最左前缀匹配 2) 避免索引列计算/函数 3) 覆盖索引避免回表 4) 联合索引注意顺序（区分度高的在前）5) 避免隐式类型转换 6) 深分页优化（游标/子查询）。联合索引 (a,b,c) 能用于 a、a+b、a+b+c，但不能用于 b 单独。',
    choices: ['InnoDB 使用 B 树索引', '最左前缀可跳过中间列', '避免索引列计算可提升性能', '联合索引 (a,b,c) 可直接用于 b'],
    correct: 2
  },
  {
    id: 'j15',
    topic: 'Redis',
    difficulty: '中等',
    question: 'Redis 的持久化机制 RDB 和 AOF 有什么区别？',
    answer: 'RDB（快照）：定时生成全量数据快照，恢复快，文件小，可能丢失最后一次快照后的数据。AOF（追加日志）：记录每次写操作命令，恢复慢，文件大，可通过 fsync 策略控制丢数据量（always/everysec/no）。混合持久化（RDB + AOF）结合两者优点，推荐配置。',
    choices: ['RDB 恢复慢', 'AOF 文件一定更小', '混合持久化结合两者优点', 'AOF 一定不丢数据'],
    correct: 2
  },
  {
    id: 'j16',
    topic: '消息队列',
    difficulty: '中等',
    question: 'RabbitMQ 和 Kafka 的核心区别？',
    answer: 'RabbitMQ：AMQP 协议，路由灵活（direct/topic/fanout），消息确认机制，适合低延迟、复杂路由场景。Kafka：高吞吐分布式日志，分区有序，批量消费，适合大数据管道、日志采集。延迟：RabbitMQ 毫秒级，Kafka 毫秒到秒级。架构：RabbitMQ 主从（镜像队列），Kafka 分区多副本 ISR。',
    choices: ['Kafka 路由更灵活', 'RabbitMQ 吞吐量更高', 'Kafka 适合日志采集', 'RabbitMQ 延迟一定更低'],
    correct: 2
  },
  {
    id: 'j17',
    topic: '分布式',
    difficulty: '困难',
    question: '分布式 CAP 理论和 BASE 理论是什么？',
    answer: 'CAP：一致性（C）、可用性（A）、分区容错（P）三者最多同时满足两个。网络分区不可避免，实际系统选择 CP（强一致，如 ZooKeeper）或 AP（最终一致，如 Eureka）。BASE：Basically Available（基本可用）、Soft state（软状态）、Eventually consistent（最终一致）。BASE 是 CAP 中 AP 方案的工程实践，通过延迟和数据冗余换可用性。',
    choices: ['CAP 三者可同时满足', 'BASE 追求强一致', 'BASE 是 AP 的工程实践', 'CAP 中 P 可避免'],
    correct: 2
  },
  {
    id: 'j18',
    topic: '设计模式',
    difficulty: '中等',
    question: '单例模式有几种实现方式？各有什么问题？',
    answer: '饿汉式（类加载就创建，线程安全，浪费内存）、懒汉式 + synchronized（线程安全但性能差）、双重检查锁定（DCL，需 volatile，JVM 指令重排问题）、静态内部类（推荐，延迟加载，线程安全，实现简洁）、枚举（最安全，防止反射和序列化破坏）。DCL 原理：第一次检查未实例化才加锁，第二次检查实例化后直接返回。',
    choices: ['枚举最安全', '饿汉式延迟加载', 'DCL 不需要 volatile', '静态内部类线程不安全'],
    correct: 0
  },
  {
    id: 'j19',
    topic: 'HTTP',
    difficulty: '简单',
    question: 'HTTP 1.0、1.1、2.0 的主要区别？',
    answer: '1.0：短连接，每次请求新建 TCP，无缓存控制头。1.1：长连接默认（keep-alive），管线化，新增 PUT/DELETE，缓存控制（Cache-Control/ETag）。2.0：多路复用（单连接并发流），二进制分帧，头部压缩（HPACK），服务器推送。3.0：QUIC 协议，UDP 传输，0-RTT 握手。',
    choices: ['1.1 默认短连接', '2.0 支持多路复用', '1.0 支持 keep-alive', '3.0 基于 TCP'],
    correct: 1
  },
  {
    id: 'j20',
    topic: '算法',
    difficulty: '中等',
    question: '快速排序的时间复杂度和优化策略？',
    answer: '平均 O(n log n)，最坏 O(n²)（已排序 + 首元素作 pivot）。优化：1) 随机 pivot 或三数取中 2) 小数组切换插入排序（< 10 元素）3) 三路快排处理重复元素多的情况 4) 尾递归优化减少栈深度。空间复杂度 O(log n)（递归栈）。不稳定排序。',
    choices: ['平均时间复杂度 O(n²)', '空间复杂度 O(n)', '三数取中可避免最坏情况', '是稳定排序'],
    correct: 2
  },
  {
    id: 'j21',
    topic: '设计模式',
    difficulty: '中等',
    question: '手写双重检查锁定（DCL）单例模式',
    answer: 'volatile 防指令重排 + 双重检查 + 私有构造',
    type: 'code',
    codeHint: '// volatile 防指令重排\n// 第一次检查 null 才加锁\n// 第二次检查防止重复创建',
    referenceSolution: 'public class Singleton {\n  private static volatile Singleton instance;\n  private Singleton() {}\n  public static Singleton getInstance() {\n    if (instance == null) {\n      synchronized (Singleton.class) {\n        if (instance == null) {\n          instance = new Singleton();\n        }\n      }\n    }\n    return instance;\n  }\n}'
  },
  {
    id: 'j22',
    topic: '集合框架',
    difficulty: '中等',
    question: '手写 LRU 缓存（基于 LinkedHashMap）',
    answer: '继承 LinkedHashMap + removeEldestEntry + capacity',
    type: 'code',
    codeHint: '// LinkedHashMap 的 accessOrder=true\n// 重写 removeEldestEntry\n// capacity 固定',
    referenceSolution: 'public class LRUCache<K, V> extends LinkedHashMap<K, V> {\n  private final int capacity;\n  public LRUCache(int capacity) {\n    super(capacity, 0.75f, true);\n    this.capacity = capacity;\n  }\n  @Override\n  protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {\n    return size() > capacity;\n  }\n}'
  },
  {
    id: 'j23',
    topic: '并发编程',
    difficulty: '中等',
    question: '手写生产者-消费者（wait/notify 实现）',
    answer: 'synchronized + wait/notify + 队列容量判断',
    type: 'code',
    codeHint: '// synchronized 锁同一对象\n// 队列满时 wait，空时 notify\n// 生产者和消费者各一线程',
    referenceSolution: 'public class ProducerConsumer {\n  private final Queue<Integer> queue = new LinkedList<>();\n  private final int MAX = 5;\n  public void produce() throws InterruptedException {\n    synchronized (queue) {\n      while (queue.size() == MAX) queue.wait();\n      queue.add(1);\n      queue.notifyAll();\n    }\n  }\n  public void consume() throws InterruptedException {\n    synchronized (queue) {\n      while (queue.isEmpty()) queue.wait();\n      queue.poll();\n      queue.notifyAll();\n    }\n  }\n}'
  },
  {
    id: 'j24',
    topic: '算法',
    difficulty: '中等',
    question: '手写二叉树层序遍历（BFS）',
    answer: 'Queue + while 循环 + 逐层输出',
    type: 'code',
    codeHint: '// 用 Queue\n// while queue 非空\n// 每轮 poll + offer left/right',
    referenceSolution: 'public List<List<Integer>> levelOrder(TreeNode root) {\n  List<List<Integer>> result = new ArrayList<>();\n  if (root == null) return result;\n  Queue<TreeNode> queue = new LinkedList<>();\n  queue.offer(root);\n  while (!queue.isEmpty()) {\n    int size = queue.size();\n    List<Integer> level = new ArrayList<>();\n    for (int i = 0; i < size; i++) {\n      TreeNode node = queue.poll();\n      level.add(node.val);\n      if (node.left != null) queue.offer(node.left);\n      if (node.right != null) queue.offer(node.right);\n    }\n    result.add(level);\n  }\n  return result;\n}'
  },
  {
    id: 'j25',
    topic: '算法',
    difficulty: '简单',
    question: '手写反转链表（迭代法）',
    answer: '三指针 prev/curr/next + while 循环',
    type: 'code',
    codeHint: '// prev=null, curr=head\n// 每轮存 next、反转指向、prev/curr 前移\n// 返回 prev',
    referenceSolution: 'public ListNode reverseList(ListNode head) {\n  ListNode prev = null;\n  ListNode curr = head;\n  while (curr != null) {\n    ListNode next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}'
  },
  {
    id: 'j26',
    topic: '算法',
    difficulty: '中等',
    question: '手写快速排序',
    answer: 'partition + 递归 + pivot 分区',
    type: 'code',
    codeHint: '// partition 返回 pivot 索引\n// 左递归 < 右递归\n// 选取最右为 pivot',
    referenceSolution: 'public void quickSort(int[] arr, int low, int high) {\n  if (low < high) {\n    int p = partition(arr, low, high);\n    quickSort(arr, low, p - 1);\n    quickSort(arr, p + 1, high);\n  }\n}\nprivate int partition(int[] arr, int low, int high) {\n  int pivot = arr[high];\n  int i = low - 1;\n  for (int j = low; j < high; j++) {\n    if (arr[j] < pivot) {\n      i++;\n      int t = arr[i]; arr[i] = arr[j]; arr[j] = t;\n    }\n  }\n  int t = arr[i+1]; arr[i+1] = arr[high]; arr[high] = t;\n  return i + 1;\n}'
  },
  {
    id: 'j27',
    topic: 'Java 基础',
    difficulty: '简单',
    question: '手写 String 反转（不使用 reverse()）',
    answer: 'char 数组 + 双指针交换',
    type: 'code',
    codeHint: '// toCharArray\n// 双指针从两端往中间走\n// 交换后 new String',
    referenceSolution: 'public String reverse(String s) {\n  char[] chars = s.toCharArray();\n  int l = 0, r = chars.length - 1;\n  while (l < r) {\n    char t = chars[l]; chars[l] = chars[r]; chars[r] = t;\n    l++; r--;\n  }\n  return new String(chars);\n}'
  },
  {
    id: 'j28',
    topic: 'OOP',
    difficulty: '中等',
    question: '手写一个简单的建造者模式（Builder）',
    answer: '静态内部类 Builder + 链式调用 + build() 方法',
    type: 'code',
    codeHint: '// 静态内部类 Builder\n// 每个字段返回 this\n// build() 返回外层对象',
    referenceSolution: 'public class User {\n  private String name;\n  private int age;\n  private User(Builder b) { this.name = b.name; this.age = b.age; }\n  public static class Builder {\n    private String name;\n    private int age;\n    public Builder name(String n) { this.name = n; return this; }\n    public Builder age(int a) { this.age = a; return this; }\n    public User build() { return new User(this); }\n  }\n}'
  },
  {
    id: 'j29',
    topic: 'OOP',
    difficulty: '中等',
    question: '手写策略模式（支付方式选择）',
    answer: 'Strategy 接口 + 多个实现 + Context 持有策略',
    type: 'code',
    codeHint: '// PaymentStrategy 接口\n// Alipay/WechatPay 实现\n// Context.setStrategy + pay',
    referenceSolution: 'interface PaymentStrategy { void pay(double amount); }\nclass Alipay implements PaymentStrategy {\n  public void pay(double amount) { System.out.println("Alipay: " + amount); }\n}\nclass WechatPay implements PaymentStrategy {\n  public void pay(double amount) { System.out.println("Wechat: " + amount); }\n}\nclass PaymentContext {\n  private PaymentStrategy strategy;\n  public void setStrategy(PaymentStrategy s) { this.strategy = s; }\n  public void pay(double amount) { strategy.pay(amount); }\n}'
  },
  {
    id: 'j30',
    topic: '集合框架',
    difficulty: '中等',
    question: '手写二分查找',
    answer: '双指针 low/high + mid + 比较',
    type: 'code',
    codeHint: '// low=0, high=len-1\n// mid = (low+high)/2\n// 等于返回 mid，大于找左，小于找右',
    referenceSolution: 'public int binarySearch(int[] arr, int target) {\n  int low = 0, high = arr.length - 1;\n  while (low <= high) {\n    int mid = low + (high - low) / 2;\n    if (arr[mid] == target) return mid;\n    else if (arr[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}'
  },
  {
    id: 'j31',
    topic: '并发编程',
    difficulty: '困难',
    question: '手写线程安全的单例（枚举方式）',
    answer: 'enum 天然序列化安全 + 单元素枚举 + 私有方法',
    type: 'code',
    codeHint: '// enum 天然线程安全\n// 单元素即单例\n// 可加方法',
    referenceSolution: 'public enum Singleton {\n  INSTANCE;\n  private int count = 0;\n  public synchronized int increment() {\n    return ++count;\n  }\n  public static Singleton getInstance() {\n    return INSTANCE;\n  }\n}'
  },
  {
    id: 'j32',
    topic: 'Spring',
    difficulty: '中等',
    question: '描述 Spring Bean 生命周期并标注关键回调',
    answer: '实例化→属性注入→Aware→BeanPostProcessor 前→初始化→BeanPostProcessor 后→使用→销毁',
    type: 'code',
    codeHint: '// 实例化(构造器) → 属性注入(setter) → BeanNameAware/BeanFactoryAware\n→ BeanPostProcessor.postProcessBeforeInitialization\n→ @PostConstruct/InitializingBean.afterPropertiesSet/init-method\n→ BeanPostProcessor.postProcessAfterInitialization\n→ 使用 → @PreDestroy/DisposableBean.destroyMethod',
    referenceSolution: '@Component\npublic class MyBean implements BeanNameAware, InitializingBean, DisposableBean {\n  private String name;\n  public MyBean() { System.out.println("1. 实例化"); }\n  public void setBeanName(String name) { this.name = name; System.out.println("3. Aware 注入"); }\n  @PostConstruct\n  public void init() { System.out.println("5. @PostConstruct"); }\n  public void afterPropertiesSet() { System.out.println("6. afterPropertiesSet"); }\n  @PreDestroy\n  public void cleanup() { System.out.println("8. @PreDestroy"); }\n}'
  }
];

const STORAGE_KEY = 'interview-flashcards-v1';

const state = {
  page: 'home',
  filter: 'all',
  searchQuery: '',
  bookmarkedIds: new Set(),
  completedIds: new Set(),
  currentQuestionId: null,
  showAnswer: false,
  mode: 'browse',
  practiceQueue: [],
  practiceIndex: 0,
  practiceWrong: [],
  practiceFinished: false,
  practiceSettings: { count: 10, topic: 'all', difficulty: 'all' },
  wrongHistory: {},
  wrongPracticeMode: false
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.bookmarkedIds = new Set(saved.bookmarkedIds || []);
    state.completedIds = new Set(saved.completedIds || []);
    if (saved.practiceWrong) state.practiceWrong = saved.practiceWrong;
    if (saved.wrongHistory) state.wrongHistory = saved.wrongHistory;
  } catch (e) { console.error('loadState failed', e); }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      bookmarkedIds: [...state.bookmarkedIds],
      completedIds: [...state.completedIds],
      practiceWrong: state.practiceWrong,
      wrongHistory: state.wrongHistory
    }));
  } catch (e) { console.error('saveState failed', e); }
}

function recordWrong(questionId, chosenIndex) {
  if (!state.wrongHistory[questionId]) state.wrongHistory[questionId] = { count: 0, lastChosen: null, lastAt: 0 };
  state.wrongHistory[questionId].count++;
  state.wrongHistory[questionId].lastChosen = chosenIndex;
  state.wrongHistory[questionId].lastAt = Date.now();
  saveState();
}

function getWrongQuestions() {
  const wrongIds = Object.keys(state.wrongHistory).filter(id => state.wrongHistory[id] && state.wrongHistory[id].count > 0);
  return BANK.filter(q => wrongIds.includes(q.id));
}

function clearWrongHistory(questionId) {
  if (questionId) {
    delete state.wrongHistory[questionId];
  } else {
    state.wrongHistory = {};
  }
  saveState();
  render();
}

function getFilteredQuestions() {
  let qs = BANK;
  if (state.filter === 'bookmarked') qs = qs.filter(q => state.bookmarkedIds.has(q.id));
  if (state.filter === 'completed') qs = qs.filter(q => state.completedIds.has(q.id));
  if (state.searchQuery) {
    const s = state.searchQuery.toLowerCase();
    qs = qs.filter(q => q.question.toLowerCase().includes(s) || q.topic.toLowerCase().includes(s) || q.tags.some(t => t.toLowerCase().includes(s)));
  }
  return qs;
}

function getStats() {
  const total = BANK.length;
  const completed = state.completedIds.size;
  const bookmarked = state.bookmarkedIds.size;
  const topicCounts = {};
  BANK.forEach(q => { topicCounts[q.topic] = (topicCounts[q.topic] || 0) + 1; });
  return { total, completed, bookmarked, topicCounts };
}

function navigateTo(page, questionId = null) {
  state.page = page;
  state.currentQuestionId = questionId;
  state.showAnswer = false;
  if (page === 'question' && questionId) {
    window.location.hash = `#question/${questionId}`;
  } else if (page === 'bookmarks') {
    window.location.hash = '#bookmarks';
  } else if (page === 'wrong-book') {
    window.location.hash = '#wrong-book';
  } else if (page === 'stats') {
    window.location.hash = '#stats';
  } else if (page === 'questions') {
    window.location.hash = '#questions';
  } else if (page === 'practice') {
    window.location.hash = '#practice';
  } else if (page === 'practice-result') {
    window.location.hash = '#practice-result';
  } else {
    window.location.hash = '';
  }
  render();
  window.scrollTo(0, 0);
}

function handleHashChange() {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith('question/')) {
    const id = hash.split('/')[1];
    const q = BANK.find(x => x.id === id);
    if (q) {
      state.page = 'question';
      state.currentQuestionId = id;
      state.showAnswer = false;
      render();
      window.scrollTo(0, 0);
    }
  } else if (hash === 'bookmarks') {
    state.page = 'bookmarks';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'wrong-book') {
    state.page = 'wrong-book';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'stats') {
    state.page = 'stats';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'questions') {
    state.page = 'questions';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'practice' || hash === 'practice-result') {
    state.page = hash === 'practice-result' ? 'practice-result' : 'practice';
    render();
    window.scrollTo(0, 0);
  } else if (hash === '') {
    state.page = 'home';
    render();
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', handleHashChange);

function toggleBookmark(id, event) {
  if (event) event.stopPropagation();
  if (state.bookmarkedIds.has(id)) state.bookmarkedIds.delete(id);
  else state.bookmarkedIds.add(id);
  saveState();
  render();
}

function toggleComplete(id, event) {
  if (event) event.stopPropagation();
  if (state.completedIds.has(id)) state.completedIds.delete(id);
  else state.completedIds.add(id);
  saveState();
  render();
}

function toggleAnswer() {
  state.showAnswer = !state.showAnswer;
  const ans = document.getElementById('answer-text');
  if (ans) {
    ans.style.display = state.showAnswer ? 'block' : 'none';
    const btn = document.getElementById('toggle-answer-btn');
    if (btn) btn.textContent = state.showAnswer ? '隐藏答案' : '显示答案';
  }
}

function toggleCodeAnswer() {
  const ans = document.getElementById('answer-text');
  if (ans) {
    const isHidden = ans.style.display === 'none';
    ans.style.display = isHidden ? 'block' : 'none';
    const btn = document.getElementById('toggle-answer-btn');
    if (btn) btn.textContent = isHidden ? '隐藏参考答案' : '显示参考答案';
  }
}

function setFilter(f) {
  state.filter = f;
  state.page = 'questions';
  render();
}

function handleSearch(e) {
  state.searchQuery = e.target.value;
  state.page = 'questions';
  render();
}

function getDifficultyColor(d) {
  if (d === '简单') return 'var(--color-accent-pear)';
  if (d === '中等') return 'var(--color-accent-amber)';
  return 'var(--color-accent-coral)';
}

function renderProgressRing(percent, size = 64, strokeWidth = 6) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform: rotate(-90deg);">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--color-paper-3)" stroke-width="${strokeWidth}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--color-accent-coral)" stroke-width="${strokeWidth}"
      stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round"
      style="transition: stroke-dashoffset 0.8s var(--ease-out);"/>
  </svg>`;
}

function renderTopicPill(topic, count) {
  const isActive = state.filter === topic;
  return `<button onclick="setFilter('${isActive ? 'all' : topic}')" 
    style="padding: 6px 14px; border-radius: var(--radius-pill); border: 1.5px solid ${isActive ? 'var(--color-accent-coral)' : 'var(--color-paper-3)'}; 
    background: ${isActive ? 'var(--color-accent-coral)' : 'transparent'}; color: ${isActive ? 'white' : 'var(--color-ink-soft)'}; 
    font-size: 13px; cursor: pointer; transition: all var(--dur-fast) var(--ease-out); font-family: var(--font-body);">
    ${topic} · ${count}
  </button>`;
}

function renderQuestionCard(q) {
  const isCompleted = state.completedIds.has(q.id);
  const isBookmarked = state.bookmarkedIds.has(q.id);
  const difficultyColor = getDifficultyColor(q.difficulty);
  return `<article class="question-card" onclick="navigateTo('question', '${q.id}')" data-id="${q.id}">
    <div class="card-header">
      <span class="topic-tag">${q.topic}</span>
      <span class="difficulty-badge" style="background: ${difficultyColor}15; color: ${difficultyColor}; border: 1px solid ${difficultyColor}30;">${q.difficulty}</span>
    </div>
    <h3 class="question-title">${q.question}</h3>
    <div class="card-footer">
      <div class="tags">${q.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="card-actions" onclick="event.stopPropagation()">
        <button class="icon-btn ${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('${q.id}')" title="收藏">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </button>
        <button class="icon-btn ${isCompleted ? 'active' : ''}" onclick="toggleComplete('${q.id}')" title="已掌握">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </button>
      </div>
    </div>
  </article>`;
}

function renderQuestionDetail(q) {
  const isCode = q.type === 'code';
  const isCompleted = state.completedIds.has(q.id);
  const isBookmarked = state.bookmarkedIds.has(q.id);
  const difficultyColor = getDifficultyColor(q.difficulty);
  const allQuestions = BANK;
  const currentIndex = allQuestions.findIndex(x => x.id === q.id);
  const prev = currentIndex > 0 ? allQuestions[currentIndex - 1] : null;
  const next = currentIndex < allQuestions.length - 1 ? allQuestions[currentIndex + 1] : null;
  return `<article class="question-detail">
    <div class="detail-header">
      <button class="back-btn" onclick="navigateTo('questions')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        返回
      </button>
      <div class="detail-meta">
        <span class="topic-tag">${q.topic}</span>
        <span class="difficulty-badge" style="background: ${difficultyColor}15; color: ${difficultyColor}; border: 1px solid ${difficultyColor}30;">${q.difficulty}</span>
        ${isCode ? '<span class="topic-tag" style="background: var(--color-accent-amber)20; color: var(--color-ink);">代码题</span>' : ''}
      </div>
    </div>
    <div class="detail-body">
          <h1 class="detail-question">${q.question}</h1>
          <div class="tags-row">${(q.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}</div>
      ${isCode ? `
      <div class="code-detail">
        <div class="code-hint">
          <div class="code-hint-label">提示</div>
          <pre class="code-block">${q.codeHint}</pre>
        </div>
        <button id="toggle-answer-btn" class="answer-toggle-btn" onclick="toggleCodeAnswer()">显示参考答案</button>
        <div id="answer-text" class="answer-box" style="display: none;">
          <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
          <pre class="code-block reference">${q.referenceSolution}</pre>
          <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
          <div class="answer-content">${q.answer}</div>
        </div>
      </div>
      ` : `
      <button id="toggle-answer-btn" class="answer-toggle-btn" onclick="toggleAnswer()">显示答案</button>
      <div id="answer-text" class="answer-box" style="display: none;">
        <div class="answer-content">${q.answer}</div>
      </div>
      `}
    </div>
    <div class="detail-footer">
      <div class="nav-buttons">
        ${prev ? `<button class="secondary-btn" onclick="navigateTo('question', '${prev.id}')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
          上一题
        </button>` : '<span></span>'}
        <div class="action-buttons">
          <button class="icon-btn large ${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('${q.id}')" title="收藏">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
          <button class="icon-btn large ${isCompleted ? 'active' : ''}" onclick="toggleComplete('${q.id}')" title="已掌握">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </button>
        </div>
        ${next ? `<button class="secondary-btn" onclick="navigateTo('question', '${next.id}')">
          下一题
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
        </button>` : '<span></span>'}
      </div>
    </div>
  </article>`;
}

function renderHome() {
  const stats = getStats();
  const progress = Math.round((stats.completed / stats.total) * 100);
  const topics = Object.entries(stats.topicCounts).map(([name, count]) => ({ name, count }));
  const recent = BANK.filter(q => state.completedIds.has(q.id)).slice(-3).reverse();
  return `<div class="home-page">
    <section class="hero-section">
      <div class="hero-content">
        <div class="hero-badge">Java Interview</div>
        <h1 class="hero-title">面试刷题本<span class="wave">👋</span></h1>
        <p class="hero-subtitle">${BANK.length} 道精选 Java 面试题，涵盖基础、OOP、集合、JVM、并发、Spring、MySQL、Redis 等核心考点</p>
        <div class="hero-actions">
          <button class="primary-btn" onclick="navigateTo('questions')">
            开始刷题
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
          <button class="primary-btn" onclick="state.mode='practice'; state.practiceQueue=[]; state.practiceFinished=false; navigateTo('practice')">
            开始自测
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </button>
          <button class="secondary-btn" onclick="navigateTo('stats')">
            查看进度
          </button>
        </div>
      </div>
      <div class="hero-visual">
        <div class="stat-card large">
          <div class="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
          </div>
          <div class="stat-number">${BANK.length}</div>
          <div class="stat-label">精选面试题</div>
        </div>
        <div class="stat-card accent">
          <div class="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
          </div>
          <div class="stat-number">${stats.completed}</div>
          <div class="stat-label">已掌握</div>
        </div>
        <div class="stat-card warm">
          <div class="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </div>
          <div class="stat-number">${stats.bookmarked}</div>
          <div class="stat-label">收藏题目</div>
        </div>
      </div>
    </section>

    <section class="topics-section">
      <h2 class="section-title">按考点分类</h2>
      <div class="topics-grid">
        ${topics.map(t => {
          const completedCount = BANK.filter(q => q.topic === t.name && state.completedIds.has(q.id)).length;
          const pct = Math.round((completedCount / t.count) * 100);
          return `<div class="topic-card" onclick="setFilter('${t.name}')">
            <div class="topic-header">
              <div class="topic-name">${t.name}</div>
              <div class="topic-progress-text">${completedCount}/${t.count}</div>
            </div>
            <div class="topic-progress-bar">
              <div class="topic-progress-fill" style="width: ${pct}%;"></div>
            </div>
            <div class="topic-count">${pct}% 完成</div>
          </div>`;
        }).join('')}
      </div>
    </section>

    ${recent.length > 0 ? `
    <section class="recent-section">
      <h2 class="section-title">最近掌握</h2>
      <div class="recent-list">
        ${recent.map(q => `<div class="recent-item" onclick="navigateTo('question', '${q.id}')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-pear)" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
          <span>${q.topic}</span>
        </div>`).join('')}
      </div>
    </section>` : ''}

    <section class="cta-section">
      <div class="cta-card">
        <h2 class="cta-title">每天进步一点点</h2>
        <p class="cta-subtitle">坚持刷题，面试不再紧张</p>
        <button class="primary-btn large" onclick="navigateTo('questions')">
          继续刷题
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    </section>
  </div>`;
}

function renderQuestions() {
  const qs = getFilteredQuestions();
  const topics = Object.entries(BANK.reduce((acc, q) => { acc[q.topic] = (acc[q.topic] || 0) + 1; return acc; }, {}))
    .map(([name, count]) => ({ name, count }));
  return `<div class="questions-page">
    <div class="questions-header">
      <h1 class="page-title">题库</h1>
      <div class="header-actions">
        <div class="search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" placeholder="搜索题目、考点..." value="${state.searchQuery}" oninput="handleSearch(event)" />
        </div>
        <button class="icon-btn" onclick="navigateTo('bookmarks')" title="收藏">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </button>
      </div>
    </div>
    <div class="filter-bar">
      <button class="filter-chip ${state.filter === 'all' ? 'active' : ''}" onclick="setFilter('all')">全部 (${BANK.length})</button>
      <button class="filter-chip ${state.filter === 'bookmarked' ? 'active' : ''}" onclick="setFilter('bookmarked')">收藏 (${state.bookmarkedIds.size})</button>
      <button class="filter-chip ${state.filter === 'completed' ? 'active' : ''}" onclick="setFilter('completed')">已掌握 (${state.completedIds.size})</button>
      ${topics.map(t => `<button class="filter-chip ${state.filter === t.name ? 'active' : ''}" onclick="setFilter('${t.name}')">${t.name} (${t.count})</button>`).join('')}
    </div>
    <div class="questions-grid">
      ${qs.length > 0 ? qs.map(q => renderQuestionCard(q)).join('') : '<div class="empty-state">没有找到匹配的题目</div>'}
    </div>
  </div>`;
}

function renderQuestion() {
  const q = BANK.find(x => x.id === state.currentQuestionId);
  if (!q) return navigateTo('questions');
  return renderQuestionDetail(q);
}

function renderBookmarks() {
  const qs = BANK.filter(q => state.bookmarkedIds.has(q.id));
  return `<div class="bookmarks-page">
    <div class="questions-header">
      <h1 class="page-title">我的收藏</h1>
      <button class="back-btn" onclick="navigateTo('questions')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        返回题库
      </button>
    </div>
    <div class="questions-grid">
      ${qs.length > 0 ? qs.map(q => renderQuestionCard(q)).join('') : '<div class="empty-state">还没有收藏题目，去题库看看吧</div>'}
    </div>
  </div>`;
}

function renderWrongBook() {
  const wrongQs = getWrongQuestions();
  const wrongCount = Object.keys(state.wrongHistory).filter(id => state.wrongHistory[id] && state.wrongHistory[id].count > 0).length;
  return `<div class="bookmarks-page">
    <div class="questions-header">
      <h1 class="page-title">错题本</h1>
      <div class="header-actions">
        ${wrongCount > 0 ? `<button class="primary-btn" onclick="startWrongPractice()">
          定向训练
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>` : ''}
        <button class="back-btn" onclick="navigateTo('home')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          返回首页
        </button>
      </div>
    </div>
    ${wrongCount === 0 ? '<div class="empty-state">还没有错题记录。做完一次自测后会自动收集错题到此处。</div>' : `
    <div class="wrong-stats">
      <div class="mini-stat"><div class="mini-stat-value">${wrongCount}</div><div class="mini-stat-label">错题种类</div></div>
      <div class="mini-stat"><div class="mini-stat-value">${Object.values(state.wrongHistory).reduce((a, w) => a + (w ? w.count : 0), 0)}</div><div class="mini-stat-label">累计错次</div></div>
      <div class="mini-stat"><div class="mini-stat-value">${wrongQs.filter(q => state.completedIds.has(q.id)).length}</div><div class="mini-stat-label">已攻克</div></div>
    </div>
    <div class="questions-grid">
      ${wrongQs.map(q => {
        const w = state.wrongHistory[q.id] || { count: 0 };
        return `<article class="question-card wrong-card" onclick="navigateTo('question', '${q.id}')" data-id="${q.id}">
          <div class="card-header">
            <span class="topic-tag">${q.topic}</span>
            <span class="wrong-count-badge">错 ${w.count} 次</span>
          </div>
          <h3 class="question-title">${q.question}</h3>
          <div class="card-footer">
            <div class="tags">${q.type === 'code' ? '<span class="tag" style="background: var(--color-accent-amber)20;">代码题</span>' : ''}</div>
            <button class="secondary-btn small" onclick="clearWrongHistory('${q.id}'); event.stopPropagation();">移除</button>
          </div>
        </article>`;
      }).join('')}
    </div>
    <div class="stats-actions">
      <button class="secondary-btn" onclick="if(confirm('确定清空所有错题记录吗？')) clearWrongHistory()">清空错题本</button>
    </div>
    `}
  </div>`;
}

function startWrongPractice() {
  const wrongQs = getWrongQuestions();
  if (!wrongQs.length) return;
  state.practiceQueue = wrongQs.slice();
  state.practiceIndex = 0;
  state.practiceWrong = [];
  state.practiceFinished = false;
  state.wrongPracticeMode = true;
  state.mode = 'practice';
  navigateTo('practice');
}

function renderStats() {
  const stats = getStats();
  const progress = Math.round((stats.completed / stats.total) * 100);
  const topicStats = Object.entries(stats.topicCounts).map(([name, total]) => {
    const completed = BANK.filter(q => q.topic === name && state.completedIds.has(q.id)).length;
    const pct = Math.round((completed / total) * 100);
    return { name, total, completed, pct };
  }).sort((a, b) => b.pct - a.pct);
  const easyCompleted = BANK.filter(q => q.difficulty === '简单' && state.completedIds.has(q.id)).length;
  const mediumCompleted = BANK.filter(q => q.difficulty === '中等' && state.completedIds.has(q.id)).length;
  const hardCompleted = BANK.filter(q => q.difficulty === '困难' && state.completedIds.has(q.id)).length;
  return `<div class="stats-page">
    <h1 class="page-title">学习统计</h1>
    <div class="stats-overview">
      <div class="stat-card large">
        ${renderProgressRing(progress)}
        <div class="stat-info">
          <div class="stat-number large">${progress}%</div>
          <div class="stat-label">总进度 · ${stats.completed}/${stats.total} 题</div>
        </div>
      </div>
      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-value">${stats.bookmarked}</div>
          <div class="mini-stat-label">收藏</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${BANK.length - stats.completed}</div>
          <div class="mini-stat-label">待刷</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${new Set(BANK.filter(q => state.completedIds.has(q.id)).map(q => q.topic)).size}/${Object.keys(stats.topicCounts).length}</div>
          <div class="mini-stat-label">覆盖考点</div>
        </div>
      </div>
    </div>
    <div class="difficulty-breakdown">
      <h2 class="section-title">难度分布</h2>
      <div class="difficulty-bars">
        <div class="diff-bar">
          <div class="diff-label">简单 · ${easyCompleted}/${BANK.filter(q => q.difficulty === '简单').length}</div>
          <div class="diff-track"><div class="diff-fill pear" style="width: ${(easyCompleted / BANK.filter(q => q.difficulty === '简单').length) * 100}%;"></div></div>
        </div>
        <div class="diff-bar">
          <div class="diff-label">中等 · ${mediumCompleted}/${BANK.filter(q => q.difficulty === '中等').length}</div>
          <div class="diff-track"><div class="diff-fill amber" style="width: ${(mediumCompleted / BANK.filter(q => q.difficulty === '中等').length) * 100}%;"></div></div>
        </div>
        <div class="diff-bar">
          <div class="diff-label">困难 · ${hardCompleted}/${BANK.filter(q => q.difficulty === '困难').length}</div>
          <div class="diff-track"><div class="diff-fill coral" style="width: ${(hardCompleted / BANK.filter(q => q.difficulty === '困难').length) * 100}%;"></div></div>
        </div>
      </div>
    </div>
    <div class="topic-progress-section">
      <h2 class="section-title">考点掌握度</h2>
      <div class="topic-progress-list">
        ${topicStats.map(t => `<div class="topic-progress-item">
          <div class="topic-progress-header">
            <span class="topic-name">${t.name}</span>
            <span class="topic-progress-text">${t.completed}/${t.total} · ${t.pct}%</span>
          </div>
          <div class="topic-progress-bar">
            <div class="topic-progress-fill" style="width: ${t.pct}%;"></div>
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="stats-actions">
      <button class="secondary-btn" onclick="if(confirm('确定要清空所有进度吗？')) { state.bookmarkedIds.clear(); state.completedIds.clear(); saveState(); render(); }">
        重置进度
      </button>
    </div>
  </div>`;
}

function startPractice() {
  let pool = BANK.slice();
  const s = state.practiceSettings;
  if (s.topic !== 'all') pool = pool.filter(q => q.topic === s.topic);
  if (s.difficulty !== 'all') pool = pool.filter(q => q.difficulty === s.difficulty);
  if (!pool.length) pool = BANK.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.practiceQueue = pool.slice(0, Math.min(s.count, pool.length));
  state.practiceIndex = 0;
  state.practiceWrong = [];
  state.practiceFinished = false;
  state.mode = 'practice';
  navigateTo('practice');
}

function answerPractice(questionId, chosenIndex, event) {
  event.stopPropagation();
  const q = BANK.find(x => x.id === questionId);
  if (!q) return;
  const correct = q.correct === chosenIndex;
  if (!correct) {
    state.practiceWrong.push({ id: q.id, chosen: chosenIndex, correct: q.correct });
    recordWrong(questionId, chosenIndex);
  }
  state.practiceIndex++;
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    navigateTo('practice-result');
  } else {
    render();
  }
}

function renderPracticeSettings() {
  const topics = Object.entries(BANK.reduce((acc, q) => { acc[q.topic] = (acc[q.topic] || 0) + 1; return acc; }, {}))
    .map(([name, count]) => ({ name, count }));
  return `<div class="practice-page">
    <div class="questions-header">
      <h1 class="page-title">自测练习</h1>
      <button class="back-btn" onclick="navigateTo('home')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        返回首页
      </button>
    </div>
    <div class="practice-settings">
      <div class="setting-row">
        <label class="setting-label">题目数量</label>
        <div class="setting-options">
          ${[5, 10, 20, BANK.length].map(n => `<button class="filter-chip ${state.practiceSettings.count === n ? 'active' : ''}" onclick="state.practiceSettings.count=${n}; render();">${n} 题</button>`).join('')}
        </div>
      </div>
      <div class="setting-row">
        <label class="setting-label">考点</label>
        <div class="setting-options">
          <button class="filter-chip ${state.practiceSettings.topic === 'all' ? 'active' : ''}" onclick="state.practiceSettings.topic='all'; render();">全部</button>
          ${topics.map(t => `<button class="filter-chip ${state.practiceSettings.topic === t.name ? 'active' : ''}" onclick="state.practiceSettings.topic='${t.name}'; render();">${t.name}</button>`).join('')}
        </div>
      </div>
      <div class="setting-row">
        <label class="setting-label">难度</label>
        <div class="setting-options">
          ${['all', '简单', '中等', '困难'].map(d => `<button class="filter-chip ${state.practiceSettings.difficulty === d ? 'active' : ''}" onclick="state.practiceSettings.difficulty='${d}'; render();">${d === 'all' ? '全部' : d}</button>`).join('')}
        </div>
      </div>
      <button class="primary-btn large" onclick="startPractice()" style="margin-top: var(--space-xl); width: 100%; justify-content: center;">
        开始自测
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  </div>`;
}

function renderPracticeQuestion() {
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    return navigateTo('practice-result');
  }
  const q = state.practiceQueue[state.practiceIndex];
  const progress = ((state.practiceIndex) / state.practiceQueue.length) * 100;
  const isCode = q.type === 'code';
  return `<div class="practice-page">
    <div class="practice-header">
      <div class="practice-progress">
        <div class="practice-progress-track"><div class="practice-progress-fill" style="width: ${progress}%;"></div></div>
        <div class="practice-progress-text">${state.practiceIndex + 1} / ${state.practiceQueue.length}</div>
      </div>
      <button class="secondary-btn small" onclick="navigateTo('home')">退出</button>
    </div>
    <div class="practice-card">
      <div class="card-header">
        <span class="topic-tag">${q.topic}</span>
        <span class="difficulty-badge" style="background: ${getDifficultyColor(q.difficulty)}15; color: ${getDifficultyColor(q.difficulty)}; border: 1px solid ${getDifficultyColor(q.difficulty)}30;">${q.difficulty}</span>
        ${isCode ? '<span class="topic-tag" style="background: var(--color-accent-amber)20; color: var(--color-ink);">代码题</span>' : ''}
      </div>
      <h2 class="practice-question">${q.question}</h2>
      ${isCode ? renderCodeQuestion(q) : `
      <div class="choices-grid">
        ${q.choices.map((c, i) => `<button class="choice-btn" onclick="answerPractice('${q.id}', ${i}, event)">${c}</button>`).join('')}
      </div>`}
    </div>
  </div>`;
}

function renderCodeQuestion(q) {
  return `<div class="code-question">
    <div class="code-hint">
      <div class="code-hint-label">提示</div>
      <pre class="code-block">${q.codeHint}</pre>
    </div>
    <div class="code-input-section">
      <label class="code-input-label">你的代码</label>
      <textarea id="code-input" class="code-input" placeholder="在此输入代码..." rows="12" spellcheck="false"></textarea>
    </div>
    <div class="code-actions">
      <button class="secondary-btn" onclick="revealCodeSolution('${q.id}')">查看参考答案</button>
      <button class="primary-btn" onclick="submitCodePractice('${q.id}', event)">提交并下一题</button>
      <button class="secondary-btn" onclick="gradeCodePractice('${q.id}', true, event)">我答对了</button>
      <button class="secondary-btn" onclick="gradeCodePractice('${q.id}', false, event)">我答错了</button>
    </div>
    <div id="reference-solution" style="display: none;">
      <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
      <pre class="code-block reference">${q.referenceSolution}</pre>
      <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
      <div class="answer-content">${q.answer}</div>
    </div>
  </div>`;
}

function revealCodeSolution(qid) {
  const el = document.getElementById('reference-solution');
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function submitCodePractice(qid, event) {
  event && event.stopPropagation();
  const code = (document.getElementById('code-input') || {}).value || '';
  state.practiceIndex++;
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    navigateTo('practice-result');
  } else {
    render();
  }
}

function gradeCodePractice(qid, correct, event) {
  event && event.stopPropagation();
  if (!correct) recordWrong(qid, -1);
  state.practiceIndex++;
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    navigateTo('practice-result');
  } else {
    render();
  }
}

function renderPracticeResult() {
  const total = state.practiceQueue.length;
  const wrongCount = state.practiceWrong.length;
  const correctCount = total - wrongCount;
  const score = total ? Math.round((correctCount / total) * 100) : 0;
  const passed = score >= 60;
  return `<div class="practice-page result-page">
    <div class="result-card ${passed ? 'pass' : 'fail'}">
      <div class="result-emoji">${passed ? '🎉' : '💪'}</div>
      <h1 class="result-title">${passed ? '练习完成' : '继续加油'}</h1>
      <div class="result-score">${score}%</div>
      <div class="result-stats">
        <div class="result-stat"><div class="result-stat-value">${total}</div><div class="result-stat-label">总题数</div></div>
        <div class="result-stat"><div class="result-stat-value correct">${correctCount}</div><div class="result-stat-label">正确</div></div>
        <div class="result-stat"><div class="result-stat-value wrong">${wrongCount}</div><div class="result-stat-label">错误</div></div>
      </div>
      ${wrongCount > 0 ? `<div class="wrong-section">
        <h2 class="section-title">错题回顾</h2>
        <div class="wrong-list">
          ${state.practiceWrong.map(w => {
            const q = BANK.find(x => x.id === w.id);
            if (!q) return '';
            if (q.type === 'code') {
              return `<div class="wrong-item">
                <div class="wrong-question">${q.question}</div>
                <div class="wrong-correct">评分要点：${q.answer}</div>
                <pre class="code-block reference">${q.referenceSolution}</pre>
              </div>`;
            }
            return `<div class="wrong-item">
              <div class="wrong-question">${q.question}</div>
              <div class="wrong-answer">你的答案：${q.choices[w.chosen] || '-'}</div>
              <div class="wrong-correct">正确答案：${q.choices[w.correct]}</div>
              <div class="wrong-explanation">${q.answer}</div>
            </div>`;
          }).join('')}
        </div>
      </div>` : ''}
      <div class="result-actions">
        <button class="primary-btn large" onclick="startPractice()">再练一次</button>
        <button class="secondary-btn large" onclick="navigateTo('home')">返回首页</button>
      </div>
    </div>
  </div>`;
}

function render() {
  const app = document.getElementById('app');
  if (!app) return;
  let content = '';
  switch (state.page) {
    case 'home': content = renderHome(); break;
    case 'questions': content = renderQuestions(); break;
    case 'question': content = renderQuestion(); break;
    case 'bookmarks': content = renderBookmarks(); break;
    case 'wrong-book': content = renderWrongBook(); break;
    case 'stats': content = renderStats(); break;
    case 'practice': content = state.practiceFinished ? renderPracticeResult() : (state.practiceQueue.length ? renderPracticeQuestion() : renderPracticeSettings()); break;
    case 'practice-result': content = renderPracticeResult(); break;
    default: content = renderHome();
  }
  app.innerHTML = content;
  updateNav();
}

function updateNav() {
  const nav = document.querySelector('.floating-nav');
  if (!nav) return;
  const links = nav.querySelectorAll('.nav-link');
  links.forEach(link => {
    const page = link.dataset.page;
    if (page === state.page || (page === 'questions' && (state.page === 'question' || state.page === 'bookmarks'))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  handleHashChange();
  window.addEventListener('hashchange', handleHashChange);
});
