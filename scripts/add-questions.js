const fs = require('fs');
const path = require('path');

const questionsDir = path.join(__dirname, '..', 'questions');

const additions = {
  core: [
    {id:'core-13',topic:'core',difficulty:'medium',question:'Java 中 == 和 equals 的区别？',options:['== 比较引用地址，equals 比较内容；但 String 重写了 equals','== 和 equals 都只比较引用','== 比较内容，equals 比较引用','两者完全相同'],answer:0,explanation:'基本类型 == 比较值；引用类型 == 比较内存地址。equals() 默认比较引用（Object 实现），但 String、Integer 重写后比较内容。',type:'choice',tags:['基础语法','equals']},
    {id:'core-14',topic:'core',difficulty:'medium',question:'Java 中 String 为什么不可变？',options:['安全（线程安全/缓存 hashcode/字符串常量池）','性能更好','为了简化设计','为了支持多线程'],answer:0,explanation:'String 不可变的三大原因：1) 线程安全（常量共享无需同步）；2) 缓存 hashCode（字符串常量池）；3) 安全（如网络密码不会被篡改）。',type:'choice',tags:['String','不可变']}
  ],
  collection: [
    {id:'collection-13',topic:'collection',difficulty:'medium',question:'TreeSet 和 TreeMap 的关系？',options:['TreeSet 底层就是 TreeMap，存入元素作为 key','TreeSet 底层是数组','TreeSet 和 TreeMap 无关','TreeSet 底层是 HashMap'],answer:0,explanation:'TreeSet = TreeMap 的封装。add(e) 实质 map.put(e, PRESENT)。因此元素按自然排序或 Comparator 排序，不允许重复。',type:'choice',tags:['TreeSet','TreeMap']},
    {id:'collection-14',topic:'collection',difficulty:'hard',question:'LinkedHashMap 的访问顺序（accessOrder）是什么？',options:['accessOrder=true 按访问顺序排序（LRU 缓存基础）；false 按插入顺序','只有插入顺序','只有访问顺序','没有排序'],answer:0,explanation:'LinkedHashMap 继承 HashMap，内部用双向链表维护顺序。accessOrder=false（默认）按插入顺序；accessOrder=true 按访问顺序（可用于实现 LRU 缓存）。',type:'choice',tags:['LinkedHashMap','LRU']},
    {id:'collection-15',topic:'collection',difficulty:'medium',question:'Vector 和 ArrayList 的区别？',options:['Vector 线程安全（方法同步），ArrayList 线程不安全；Vector 扩容 2 倍，ArrayList 1.5 倍','两者完全相同','ArrayList 线程安全','Vector 更快'],answer:0,explanation:'Vector：全方法 synchronized（线程安全），扩容 2 倍，已废弃（用 CopyOnWriteArrayList 或 Collections.synchronizedList）。ArrayList：非线程安全，扩容 1.5 倍。',type:'choice',tags:['Vector','ArrayList']}
  ],
  concurrency: [
    {id:'concurrency-13',topic:'concurrency',difficulty:'hard',question:'ReentrantLock 的公平锁和非公平锁的区别？',options:['公平锁按等待时间排队（FIFO），非公平锁允许插队（性能更好，吞吐量更高）','两者完全相同','公平锁性能更好','非公平锁绝对公平'],answer:0,explanation:'公平锁：等待队列中等待时间最长的线程先获取锁（FIFO，避免饥饿但吞吐量低）。非公平锁：允许新来的线程插队（吞吐量高，但可能造成饥饿）。默认非公平。',type:'choice',tags:['ReentrantLock','公平锁']},
    {id:'concurrency-14',topic:'concurrency',difficulty:'medium',question:'ReadWriteLock 的原理？适用场景？',options:['读写分离锁（读共享、写独占），提高读多写少场景的并发度','只有读锁','只有写锁','读写都独占'],answer:0,explanation:'ReadWriteLock：读锁共享（多个线程同时读），写锁独占（只有一个线程写）。适用：读多写少场景（缓存、配置中心）。注意：写饥饿问题。',type:'choice',tags:['ReadWriteLock','读写锁']},
    {id:'concurrency-15',topic:'concurrency',difficulty:'hard',question:'StampedLock 是什么？与 ReadWriteLock 的区别？',options:['乐观读锁（Optimistic Reading）+ 悲观读锁 + 写锁；性能优于 ReadWriteLock，但不支持重入','只有悲观锁','只有读锁','与 ReadWriteLock 完全相同'],answer:0,explanation:'StampedLock（Java 8）：三种模式——写锁（排他）、悲观读锁（共享）、乐观读锁（无锁，通过 validate 校验）。性能优于 ReadWriteLock，但不支持重入、不支持 Condition。',type:'choice',tags:['StampedLock','锁']}
  ],
  jvm: [
    {id:'jvm-09',topic:'jvm',difficulty:'medium',question:'JVM 类加载过程（加载、链接、初始化）？',options:['加载（加载字节码）、链接（验证+准备+解析）、初始化（执行 clinit）','只有加载','只有初始化','只有链接'],answer:0,explanation:'加载：读取字节码，生成 Class 对象。链接：验证（文件格式/元数据/字节码/引用）、准备（给静态变量分配内存、赋零值）、解析（常量池符号引用→直接引用）。初始化：执行 <clinit>()，为静态变量赋值。',type:'choice',tags:['JVM','类加载']},
    {id:'jvm-10',topic:'jvm',difficulty:'hard',question:'JVM 垃圾回收器 G1 和 ZGC 的区别？',options:['G1（Region 化，可预测停顿）；ZGC（Colored Pointer，<1ms 停顿，JDK 11+）','两者完全相同','G1 比 ZGC 延迟更低','ZGC 比 G1 吞吐量高'],answer:0,explanation:'G1：Region 化堆，并行标记 + 并发整理，可配置最大停顿时间。ZGC：Colored Pointer + Load Barrier，停顿时间 <1ms，不受堆大小影响，JDK 11+ 实验版。',type:'choice',tags:['JVM','GC','G1','ZGC']},
    {id:'jvm-11',topic:'jvm',difficulty:'medium',question:'Java 内存模型（JMM）是什么？解决了什么问题？',options:['定义线程与主内存交互规则，解决并发可见性/有序性/原子性问题','解决内存泄漏','解决类加载问题','解决 GC 问题'],answer:0,explanation:'JMM：定义变量存储规则、工作内存/主内存交互、可见性/有序性保证（happens-before）。解决：可见性（volatile）、有序性（禁止指令重排）、原子性（synchronized/CAS）。',type:'choice',tags:['JVM','JMM']}
  ],
  spring: [
    {id:'spring-09',topic:'spring',difficulty:'medium',question:'Spring 循环依赖是什么？如何解决？',options:['三级缓存（singletonObjects/earlySingletonObjects/singletonFactories）；setter 注入可解决，构造器注入不可解决','构造器注入可解决','无法解决','只有 AOP 会有循环依赖'],answer:0,explanation:'循环依赖：A 依赖 B，B 依赖 A。Spring 通过三级缓存解决。setter/字段注入可解决，构造器注入会抛异常。',type:'choice',tags:['Spring','循环依赖']},
    {id:'spring-10',topic:'spring',difficulty:'medium',question:'Spring Boot 自动装配原理？',options:['@SpringBootConfiguration + @EnableAutoConfiguration + @ComponentScan；通过 spring.factories 加载自动配置类','只有 @SpringBootApplication','只有自动配置类','没有自动装配'],answer:0,explanation:'@SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan。@EnableAutoConfiguration 通过 spring.factories 加载自动配置类，根据条件注解激活。',type:'choice',tags:['Spring Boot','自动装配']},
    {id:'spring-11',topic:'spring',difficulty:'medium',question:'Spring Boot Starter 的作用？',options:['一站式依赖管理（如 spring-boot-starter-web 引入 spring-webmvc + tomcat + jackson）','只有日志功能','只有数据库功能','没有作用'],answer:0,explanation:'Starter：解决依赖混乱，一个 starter 引入相关依赖集合。如 spring-boot-starter-web = spring-webmvc + tomcat + jackson + spring-boot-starter-tomcat。',type:'choice',tags:['Spring Boot','Starter']},
    {id:'spring-12',topic:'spring',difficulty:'medium',question:'Spring 中 BeanFactory 和 ApplicationContext 的区别？',options:['BeanFactory（基础容器，延迟加载）；ApplicationContext（扩展容器，支持 AOP/事件/国际化/Web）','两者完全相同','ApplicationContext 功能更少','BeanFactory 支持事件'],answer:0,explanation:'BeanFactory：基础 IoC 容器，延迟加载。ApplicationContext：扩展容器，饿汉加载，支持国际化、事件传播、AOP、Web 环境。',type:'choice',tags:['Spring','容器']}
  ],
  mysql: [
    {id:'mysql-09',topic:'mysql',difficulty:'hard',question:'MySQL 聚簇索引和非聚簇索引（二级索引）的区别？',options:['聚簇索引（主键）叶子节点存完整数据；二级索引叶子节点存主键值，需回表','两者都存完整数据','两者都只存键值','没有聚簇索引'],answer:0,explanation:'聚簇索引（InnoDB 主键）：叶子节点存储完整行数据。二级索引：叶子节点存储主键值，查询时先查二级索引得到主键，再回表查聚簇索引。',type:'choice',tags:['MySQL','索引']},
    {id:'mysql-10',topic:'mysql',difficulty:'medium',question:'MySQL 索引覆盖（Covering Index）是什么？',options:['查询所需字段都在索引中，无需回表；可大幅提升性能','所有查询都需要回表','索引只能包含主键','覆盖索引会降低性能'],answer:0,explanation:'覆盖索引：SELECT 的列都在索引中，InnoDB 只需扫描索引树，无需回表。条件：1) 索引包含所有查询字段；2) 避免 SELECT *。',type:'choice',tags:['MySQL','索引覆盖']},
    {id:'mysql-11',topic:'mysql',difficulty:'hard',question:'MySQL 事务隔离级别中，RR 如何解决幻读？',options:['Next-Key Lock（行锁 + 间隙锁）+ MVCC 快照读，避免插入/删除幻影行','RR 不能解决幻读','RR 通过表锁解决','RR 通过乐观锁解决'],answer:0,explanation:'RR（可重复读）解决幻读：1) MVCC 快照读（Undo Log + ReadView）；2) 当前读使用 Next-Key Lock（行锁 + 间隙锁），锁定范围内的插入/删除操作。',type:'choice',tags:['MySQL','事务','幻读']}
  ],
  redis: [
    {id:'redis-07',topic:'redis',difficulty:'medium',question:'Redis 的 String 底层实现？',options:['int（8字节整数）、embstr（≤44字节短字符串）、raw（>44字节长字符串）','只有 raw','只有 int','只有 embstr'],answer:0,explanation:'String 底层：int（8 字节整数）、embstr（≤44 字节，连续内存）、raw（>44 字节，SDS + 对象分离）。',type:'choice',tags:['Redis','String']},
    {id:'redis-08',topic:'redis',difficulty:'medium',question:'Redis 的 Hash 底层实现？',options:['ziplist（小集合）、hashtable（大集合）','只有 hashtable','只有 ziplist','只有 linked list'],answer:0,explanation:'Hash 底层：当所有字段都满足 ziplist 编码条件时使用 ziplist（紧凑内存），否则使用 hashtable（O(1) 查找）。',type:'choice',tags:['Redis','Hash']},
    {id:'redis-09',topic:'redis',difficulty:'medium',question:'Redis 的 Set 和 ZSet 底层实现？',options:['Set：intset（纯整数）/hashtable；ZSet：ziplist + skiplist（跳表）','Set：只有 hashtable','ZSet：只有红黑树','两者都只有 hashtable'],answer:0,explanation:'Set：intset（纯整数，紧凑）+ hashtable。ZSet：跳表（skiplist）+ dict（哈希表）。跳表用于有序操作。',type:'choice',tags:['Redis','Set','ZSet']},
    {id:'redis-10',topic:'redis',difficulty:'medium',question:'Redis Pipeline 的作用？',options:['批量执行命令，减少 RTT（往返时间），提升吞吐量','单条命令执行','只用于事务','没有作用'],answer:0,explanation:'Pipeline：批量发送多个命令到 Redis，一次性返回结果。作用：减少网络 RTT（往返时间）。注意：pipeline 非原子（中间有错误不影响后续）。',type:'choice',tags:['Redis','Pipeline']}
  ],
  mq: [
    {id:'mq-09',topic:'mq',difficulty:'hard',question:'如何保证消息的顺序消费？',options:['相同业务标识（如 orderId）的消息发到同一个队列/分区，消费者单线程消费','消息队列自动保证','消息乱序是正常的','无法保证'],answer:0,explanation:'顺序消费保障：1) 消息发送：相同业务标识发到同一个队列/RabbitMQ 队列/Kafka 相同 partition；2) 消费者：单线程消费或内存队列 + 单线程处理。',type:'choice',tags:['MQ','顺序消费']},
    {id:'mq-10',topic:'mq',difficulty:'medium',question:'Kafka 的消息可靠性如何保证（ACK 机制）？',options:['acks=0/1/all（all 最可靠，需 ISR 全副本确认）；配合 min.insync.replicas','只有 acks=1','只有 acks=0','没有 ACK 机制'],answer:0,explanation:'acks=0：不等待确认，最快但最不可靠。acks=1（默认）：Leader 写入本地即返回。acks=all（-1）：所有 ISR 副本写入成功才返回，最可靠。',type:'choice',tags:['Kafka','ACK']},
    {id:'mq-11',topic:'mq',difficulty:'hard',question:'如何保证 RabbitMQ 的消息不丢失（生产者→Broker→消费者）？',options:['生产者 confirm + 持久化；Broker 持久化 + 镜像队列；消费者手动 ack','消息总会丢失','自动 ack 即可','只有持久化即可'],answer:0,explanation:'生产者：confirm 模式（异步确认）。Broker：持久化交换机/队列 + 消息标记 persistent + 镜像队列。消费者：手动 ack（autoAck=false），处理完再确认。',type:'choice',tags:['RabbitMQ','可靠性']}
  ],
  'design-patterns': [
    {id:'design-11',topic:'design-patterns',difficulty:'medium',question:'模板方法模式是什么？适用场景？',options:['定义算法骨架（抽象类），子类实现具体步骤；适用流程固定、步骤可变（如 JUnit/Spring IOC）','每个步骤都固定','没有抽象类','没有适用场景'],answer:0,explanation:'模板方法：抽象类定义算法骨架（final 方法），具体步骤交给子类实现。适用：流程固定、细节变化的场景（如 JUnit TestCase）。',type:'choice',tags:['设计模式','模板方法']},
    {id:'design-12',topic:'design-patterns',difficulty:'medium',question:'组合模式（Composite）的实现？',options:['树形结构统一处理（Component 接口 + Leaf/Composite 子类），客户端无需区分叶子和组合','只有叶子节点','只有组合节点','两者必须区分'],answer:0,explanation:'组合模式：Component（抽象组件）+ Leaf（叶子）+ Composite（组合）。客户端统一使用 Component 接口，无需区分叶子和组合。适用：文件系统、菜单树。',type:'choice',tags:['设计模式','组合模式']},
    {id:'design-13',topic:'design-patterns',difficulty:'medium',question:'享元模式（Flyweight）的实现？',options:['共享对象池（内部状态共享 + 外部状态区分），减少对象创建（如字符串常量池、数据库连接池）','所有对象都共享','没有外部状态','只用于不可变对象'],answer:0,explanation:'享元模式：将对象分为内部状态（共享，如字符）和外部状态（不共享，如字体/颜色）。通过工厂管理对象池。适用：字符串常量池、数据库连接池。',type:'choice',tags:['设计模式','享元模式']},
    {id:'design-14',topic:'design-patterns',difficulty:'medium',question:'外观模式（Facade）是什么？适用场景？',options:['统一接口封装复杂子系统，客户端只需调用简单接口；适用简化第三方 SDK 调用','直接调用子系统','没有子系统的概念','外观模式就是代理模式'],answer:0,explanation:'外观模式：提供一个统一的高级接口，封装底层复杂子系统。客户端无需了解子系统细节。适用：简化第三方库调用。',type:'choice',tags:['设计模式','外观模式']},
    {id:'design-15',topic:'design-patterns',difficulty:'medium',question:'备忘录模式（Memento）的实现？',options:['保存对象状态快照（Originator + Memento + Caretaker），支持撤销/恢复','没有状态保存','只有 Originator','只有 Caretaker'],answer:0,explanation:'备忘录模式：Originator（创建/恢复快照）+ Memento（快照对象）+ Caretaker（管理快照）。适用：撤销/恢复（Ctrl+Z）、编辑器历史记录、游戏存档。',type:'choice',tags:['设计模式','备忘录模式']}
  ]
};

let totalAdded = 0;
for (const [topic, newQuestions] of Object.entries(additions)) {
  const filePath = path.join(questionsDir, topic + '.json');
  if (!fs.existsSync(filePath)) {
    console.log('跳过（不存在）：' + topic);
    continue;
  }
  const existing = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const existingIds = new Set(existing.map(q => q.id));
  const filtered = newQuestions.filter(q => !existingIds.has(q.id));
  const merged = existing.concat(filtered);
  fs.writeFileSync(filePath, JSON.stringify(merged, null, 2), 'utf-8');
  console.log('✓ ' + topic + ': ' + existing.length + ' -> ' + merged.length + ' (+' + filtered.length + ')');
  totalAdded += filtered.length;
}

console.log('\n新增题目总数：' + totalAdded);
