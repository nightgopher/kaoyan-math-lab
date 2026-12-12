import type { QuizSet, Question } from './quizzes';

// 已发布的主题顺序、题号和选项顺序与错题本引用绑定，只在末尾追加。
const readings = `通勤时间|commute 通勤/extend 延长/shift 轮班/reliable 可靠的/route 路线|A factory asked the city to shorten the commute for its workers.~Although the city could not extend the railway, it made buses more reliable by matching their schedules to shift changes.~Workers on the same route now spend less time waiting.|尽管市政府无法延长铁路，却通过让公交时刻与换班时间相衔接，提高了公交服务的可靠性。|Better timing reduced the wait|A longer railway saved time|Workers moved closer to the factory|给公交公司写一封建议邮件，说明夜班员工的需求。|Although|Unless|Because of
图书馆的座位|reserve 预约/vacant 空着的/policy 规定/release 放出/available 可用的|Students could reserve a library seat for the entire day.~The policy, which was intended to save time, often left desks vacant while other students waited outside.~A rule to release unused seats after twenty minutes made more desks available.|这项原本为了节省时间的规定，却常使书桌空着，而其他学生在外面等候。|Reservations can leave resources idle|The library lacked furniture|Longer bookings increased access|为图书馆写一则座位新规通知，交代时间和目的。|while|despite|instead
远程协作|remote 远程的/colleague 同事/assume 假定/response 回应/urgent 紧急的|A remote team recorded how often a colleague sent a second message.~People who assumed that a slow response meant a lack of interest tended to interrupt their colleagues more often.~The team decided to label only urgent requests.|那些把回复慢视为缺乏兴趣的人，往往更频繁地打断同事。|Expectations about replies shaped interruptions|All requests required quick replies|Remote work ended interruptions|给新同事说明如何标记紧急消息并礼貌约定回复时间。|who|which|whose
绿色街道|shade 阴凉处/pavement 路面/measure 测量/exposure 暴露/benefit 益处|Street trees provide shade, but their location matters.~When researchers measured the temperature of the pavement, they found that trees near bus stops reduced passengers' exposure to heat most effectively.~The benefit depended on where people waited.|研究人员测量路面温度时发现，公交站附近的树最能有效减少乘客暴露在高温下的时间和程度。|Planting sites should reflect human activity|More pavement always means cooler streets|Tree location makes little difference|向社区写信推荐一处植树地点，说明受益人群。|where|whose|during
样本的偏差|survey 调查/capture 反映/resident 居民/conclusion 结论/exclude 排除|A survey of park users reported growing demand for sports facilities.~What the survey failed to capture was the opinion of residents who stayed away because there were too few benches.~A conclusion based on visitors alone may exclude those most in need of change.|调查未能反映的是那些因长椅太少而不去公园的居民的意见。|Nonusers may supply missing evidence|The survey included all residents|Visitors rejected sports facilities|写一段调查报告，说明样本局限并提出补充调查方法。|because|despite|unless
等待的价值|delay 延迟/recall 回忆/interval 间隔/retain 保持/effort 努力|A class compared immediate practice with delayed practice.~Students who had to recall a rule after a longer interval made more mistakes at first but retained it longer.~The extra effort appeared useful on a later test.|必须在较长间隔后回忆规则的学生起初犯错更多，但记得更久。|Early performance can hide later gains|The delayed group always made fewer mistakes|Extra practice was never useful|给同学写一封复习建议邮件，用具体例子解释间隔练习。|but|so that|in case
博物馆的标签|exhibit 展品/label 标签/interpret 解读/context 背景/encourage 鼓励|A museum tested two labels beside the same exhibit.~Visitors given a question before the historical context spent more time trying to interpret the object themselves.~The curators now encourage visitors to look before they read.|先看到问题、再了解历史背景的参观者花了更多时间尝试自行解读这件物品。|A question can invite closer observation|Visitors preferred longer biographies|The object was replaced in the trial|写一则博物馆参观活动邀请，介绍一项观察任务。|before|despite|instead
试用与选择|trial 试用/subscription 订阅/cancel 取消/renew 续订/reminder 提醒|A magazine offered a free trial of its digital subscription.~After a reminder made it easier for readers to cancel, fewer subscriptions were renewed by accident.~Readers who chose to renew stayed longer on average.|提醒让读者更容易取消订阅后，意外续订的情况减少了。|A reminder made renewal more deliberate|Every reader cancelled the subscription|The magazine ended its free trial|拟一封清晰的续订提醒，写明期限和取消方式。|by accident|on purpose|in advance
同伴互评|draft 草稿/revise 修改/peer 同伴/feedback 反馈/argument 论点|Writers shared a first draft with a peer.~Those who received feedback in the form of questions were more likely to revise their argument than those who received only corrections of spelling.~The two groups spent similar amounts of time editing.|收到提问式反馈的人，比只收到拼写纠正的人更可能修改自己的论点。|The form of feedback affected revision|Spelling was the only concern|More editing time explained the result|给同学的文章写两条提问式反馈，再解释其中一条。|than|as|despite
价格标签|purchase 购买/discount 折扣/estimate 估算/expense 费用/maintenance 维护|A discount made one printer look like an attractive purchase.~Once buyers were asked to estimate the expense of ink and maintenance over three years, many chose a different model.~The cheapest machine was no longer the obvious choice.|当买家被要求估算三年的墨水和维护费用时，许多人改选了另一款。|Long-term costs influenced choices|The discounted printer used no ink|Every buyer chose the lowest price|比较两款设备，写一段采购建议并说明长期成本。|Once|Despite|Instead
研究的复现|replicate 重复验证/finding 发现/procedure 步骤/detail 细节/consistent 一致的|Two laboratories tried to replicate a surprising finding.~Only after the original team described a missing detail in the procedure did the results become consistent.~The detail concerned the order in which samples were mixed.|直到原团队说明实验步骤中遗漏的一个细节后，结果才变得一致。|Precise methods helped explain disagreement|The laboratories used identical instructions at first|The finding could never be repeated|说明公开研究步骤的意义，举例并回应一种反对意见。|Only after|Due to|Rather than
创新扩散|adopt 采用/device 装置/demonstration 示范/complex 复杂的/neighbor 邻居|Farmers were slow to adopt a new device.~A demonstration by a neighbor convinced more farmers than a detailed report on how the complex machine worked.~They wanted to see it operate under familiar conditions.|与一份说明复杂机器工作原理的详细报告相比，邻居的示范说服了更多农民。|Local examples made the device credible|The report was more persuasive|The device was never tested locally|为一次新技术演示活动写邀请函，交代参与者可看到什么。|than|as|despite
注意力切换|interrupt 打断/concentrate 集中注意力/recover 恢复/previous 先前的/mental 心理的|A short call can interrupt a demanding task.~Even when the conversation takes only a minute, the mental effort required to recover the previous train of thought can be considerable.~Some teams now protect a period in which staff can concentrate.|即使谈话只持续一分钟，恢复先前思路所需的脑力也可能相当大。|The cost can outlast the call|Brief calls always improve focus|Staff spend most of the day talking|写一段讨论工作中设置免打扰时段的利弊。|Even when|In spite of|Regardless of
修复旧物|repair 修理/access 获取渠道/spare 备用的/affordable 负担得起的/discard 丢弃|A local shop teaches customers to repair household goods.~Without access to affordable spare parts, however, even skilled owners may have to discard a broken product.~The shop has begun to collect reusable components.|然而，如果无法获得价格合适的备件，即使手艺熟练的物主也可能不得不丢弃损坏的产品。|Skills alone cannot ensure a repair|Owners do not wish to learn|The shop sells only new products|写一份社区旧物修复活动招募通知，列出可携带的物品。|however|therefore|for instance
词典使用|definition 定义/encounter 遇到/infer 推断/meaning 含义/confirm 确认|A teacher hid dictionary definitions during the first reading.~Students were asked to infer the meaning of an unfamiliar word from the examples they encountered before checking a dictionary.~They could then confirm or revise their guesses.|学生先要根据读到的例子推断生词含义，然后再查词典。|Looking up a word followed an initial guess|Dictionaries were forbidden throughout|Students memorized definitions before reading|给学弟写一封英语阅读建议信，展示一个猜词例子。|before|despite|unless
能源账单|consume 消耗/household 家庭/compare 比较/average 平均水平/reduce 减少|A utility showed each household how much power it consumed.~Families that learned they used more than the neighborhood average were more likely to reduce consumption than those given a bill alone.~The comparison was inexpensive to provide.|得知用电量高于社区平均水平的家庭，比只收到账单的家庭更可能减少用电。|Relative information affected behavior|All families were charged less|The utility raised prices during the trial|用一段英文说明比较信息为何可能影响家庭习惯。|than|as|except
失落的声音|archive 档案馆/record 记录/dialect 方言/preserve 保存/generation 一代人|An archive invited young people to record conversations in a local dialect.~What began as an attempt to preserve a few traditional songs became a dialogue between generations.~Several families now contribute recordings every month.|起初旨在保存几首传统歌曲的尝试，后来变成了代际对话。|The project developed a social purpose|Only professional singers participated|Families stopped making recordings|给档案馆写一封志愿申请信，介绍你的技能和时间。|What|Which|It
城市菜园|plot 小块土地/harvest 收获/share 分享/skill 技能/sustain 维持|A community garden offered every family a small plot.~Although the first harvest was modest, the skills that neighbors shared helped sustain the project through a second year.~Attendance at weekend workshops continued to rise.|虽然第一次收成不多，但邻居之间分享的技能帮助这个项目持续到了第二年。|Learning together helped the garden survive|Large profits funded the second year|Interest in workshops declined|为社区菜园写一则周末工作坊通知，说明参与收益。|Although|Because of|In spite of
交通数据|predict 预测/traffic 交通状况/pattern 规律/exception 例外/accurate 准确的|An app used past traffic patterns to predict travel times.~The more accurately it described an ordinary morning, the easier it was to forget that a public event could make today an exception.~Its designers added a notice for unusual conditions.|它对普通早晨的描述越准确，人们就越容易忘记一场公共活动可能使今天成为例外。|Predictions depend on conditions|Past data are useless in all cases|Public events follow a fixed pattern|写一段图表分析，解释平均通勤时间为何可能掩盖异常值。|the easier|the easiest|easy
共享工具|borrow 借入/equipment 设备/demand 需求/supply 供应/identify 识别|A neighborhood center lets residents borrow equipment.~By recording requests it could not meet, the center was able to identify demand that its lending figures had hidden.~It increased the supply of the most frequently requested tools.|通过记录未能满足的请求，中心得以识别被借出量数据掩盖的需求。|Unmet requests informed purchasing decisions|The center stopped tracking requests|Borrowing fell because prices rose|给中心负责人写一段建议，说明还应收集什么数据。|By|Unless|During
默认设置|default 默认选项/option 选项/select 选择/preference 偏好/reflect 反映|A website changed its default delivery option.~The fact that many shoppers selected the new option did not necessarily reflect a change in what they preferred.~Some had simply accepted the first choice on the screen.|许多购物者选择了新选项，这一事实未必反映了他们偏好的变化。|Defaults may shape observed choices|Preferences certainly changed|Shoppers compared every alternative|论述线上服务为什么应允许用户轻松修改默认选项。|that|whose|whether
记忆与照片|image 图像/memory 记忆/capture 拍摄/feature 特征/notice 注意到|Visitors were asked to capture an image of a sculpture.~Those who focused on a particular feature while taking a photograph remembered details that casual visitors often failed to notice.~How the camera was used seemed to matter.|拍照时专注于某个特征的人记住了普通参观者往往未能注意的细节。|Purposeful attention may support memory|Every photograph improves memory equally|The visitors saw different sculptures|用一个具体场景讨论拍照如何影响观察。|while|unless|despite
志愿者的时间|volunteer 志愿者/commitment 承诺/schedule 时间表/flexible 灵活的/participate 参与|A charity needed volunteers for a weekly reading program.~Once it offered a flexible schedule, people unable to make a regular commitment could participate as well.~The charity kept a small team to coordinate shifts.|提供灵活的时间安排后，无法承诺定期参加的人也能参与其中。|Flexibility opened the program to more people|The charity eliminated all coordination|Reading sessions became less frequent|作为志愿者协调员，为上班族设计一份轮班邀请。|Once|In spite of|Except
科学报道|claim 论断/evidence 证据/association 关联/cause 原因/distinguish 区分|A headline made a strong claim about study habits.~The evidence showed an association between sleep and performance, but it could not distinguish the cause from the effect.~The editor asked for a more cautious headline.|证据显示睡眠与表现存在关联，但无法区分因果。|The headline overstated what the study showed|The evidence proved a single cause|The editor requested a stronger claim|写信建议校报更正一条夸大相关性的标题。|but|so that|in order to
雨水收集|surface 表面/absorb 吸收/runoff 地表径流/replace 替换/flood 洪水|A city began to replace concrete surfaces with gardens.~By allowing soil to absorb more rainfall, the gardens reduced the runoff that had contributed to local flooding.~Engineers continued to monitor the drains.|花园使土壤能够吸收更多降雨，从而减少了曾加剧当地内涝的地表径流。|Gardens changed how rainfall moved|All drains became unnecessary|The city paved over its gardens|向校园后勤部门推荐一项雨水管理改进措施。|By|Unless|Until
公平的评分|assess 评价/criteria 标准/judge 评判/bias 偏差/score 分数|Teachers met to discuss how to assess essays.~When judges applied shared criteria to anonymous samples, the gap between their scores narrowed, though some bias remained.~The group next compared its comments on each essay.|评阅人用共同标准评判匿名样本时，评分差距缩小了，但仍有一些偏差。|Common criteria improved agreement|All essays received identical scores|Anonymity eliminated every bias|为写作互评拟定两条标准并说明各自作用。|though|despite|because of
城市夜空|artificial 人造的/light 光线/direct 引导/visible 可见的/restrict 限制|A town wanted to restrict the spread of artificial light.~By directing lamps toward the ground, it made more stars visible without leaving the streets dark.~Residents could still see the pavement clearly.|通过让灯光朝向地面，小镇使更多星星可见，同时没有让街道陷入黑暗。|The town balanced two lighting needs|Every street lamp was removed|The project reduced visibility on roads|写一段关于城市照明兼顾便利与环境的短评。|without|unless|instead
遗产保护|restore 修复/original 原来的/material 材料/structure 结构/trace 痕迹|Workers began to restore a historic station.~Rather than replace every worn surface, the team retained original materials wherever the structure was sound.~Some traces of former use remain visible.|团队没有更换所有磨损的表面，而是在结构完好的地方保留了原有材料。|Restoration preserved signs of earlier use|The station was rebuilt from scratch|All damaged structures were left untouched|描述你想保留的一处旧建筑及其值得保留的细节。|Rather than|Despite|Due to
职业学习|training 培训/transfer 迁移/apply 应用/routine 常规的/novel 新颖的|A course promised to transfer classroom learning to the workplace.~Employees who could apply a rule to routine tasks often struggled when a novel problem required the same principle.~The instructor introduced more varied examples.|能将规则应用于常规任务的员工，在面对需要同一原理的新问题时却常感到困难。|Practice should include unfamiliar situations|Routine tasks never required the rule|The course stopped using examples|给培训负责人写一封改善课程的邮件，提出一种新练习。|when|despite|regardless of
共享空间|access 使用机会/public 公共的/barrier 障碍/entrance 入口/remove 消除|A public building added a second entrance.~Although the new door removed one barrier to access, visitors still struggled to find it because the signs were unclear.~The building manager revised the map.|尽管新门消除了一道通行障碍，标识不清仍使访客很难找到它。|Physical access also requires clear information|Visitors disliked the new map|The new entrance was closed|给访客写一份路线说明，加入无障碍通行提示。|Although|In spite of|Because of
信息过载|source 来源/summary 摘要/limit 限制/attention 注意力/essential 必不可少的|A briefing drew on a dozen sources.~Because readers had limited time, the editor placed essential facts in a short summary and linked each fact to its source.~Readers could choose which details deserved closer attention.|由于读者时间有限，编辑把关键信息放在简短摘要中，并给每条信息附上来源链接。|The design supported different depths of reading|The editor removed the original sources|Readers were required to study every detail|讨论精简信息与保留来源之间的平衡。|Because|Owing to|Despite
实验中的对照|experiment 实验/control 对照/treatment 处理/observe 观察/attribute 归因于|An experiment compared two methods of teaching vocabulary.~Without a control group receiving the same amount of practice, researchers could not attribute the observed improvement to the new treatment alone.~They redesigned the study.|如果没有接受同等练习量的对照组，研究人员就不能把观察到的进步仅归因于新处理方式。|Practice time was a possible explanation|The new method was proved superior|No improvement was observed|给研究团队提一条改进对照实验的建议并解释原因。|Without|Unless|Even though
食物浪费|portion 份量/waste 浪费/reduce 减少/offer 提供/request 请求|A cafeteria tried to reduce food waste.~When smaller portions were offered as the standard meal, diners could still request more food at no additional cost.~Less food was left on plates.|当较小份量被作为标准餐提供时，就餐者依然可以免费要求添餐。|The change preserved choice while reducing waste|Diners paid more for extra food|Everyone had to eat the same amount|针对校园餐余垃圾写一份简短倡议。|When|Despite|Instead of
开放数据|publish 发布/dataset 数据集/document 记录/variable 变量/reuse 再利用|A team published a dataset on housing.~What made the information useful for reuse was the care with which the team documented how each variable had been measured.~Other researchers could compare the results with their own.|使这些信息便于再次利用的，是团队对每个变量测量方法所做的细致记录。|Documentation made the dataset easier to interpret|The team concealed measurement methods|The data could serve only one study|写一段说明开放研究数据时还应提供哪些信息。|which|what|that
技能退化|automation 自动化/operator 操作员/manual 手工的/maintain 保持/rare 罕见的|Automation made the work of operators easier.~Yet the more routine decisions the system handled, the fewer opportunities remained for staff to maintain manual skills.~The team now rehearses rare situations.|然而，系统处理的常规决策越多，员工保持手动操作技能的机会就越少。|Automation created a new training need|Operators had more manual practice|Rehearsals became unnecessary|讨论自动化带来的能力变化，并提出培训方案。|the fewer|the fewest|few
文献的边界|review 综述/include 包括/estimate 估计/omit 遗漏/effect 效应|A review included only published studies.~If small effects were less likely to be reported, the average effect estimated from these studies could be too large.~The authors searched for omitted results.|如果效应较小的研究结果较少被报告，用这些研究估计出的平均效应就可能偏大。|Selective reporting could distort the estimate|All unpublished results were identical|Every small effect was reported|向读者解释为何综述需要说明文献筛选标准。|If|In spite of|Because of
共享单车|station 站点/return 归还/peak 高峰/capacity 容量/expand 扩大|A bicycle station often reached capacity at the morning peak.~Until the operator expanded the space available for returns, commuters had to leave bicycles several blocks away.~Adding bicycles alone would have made the problem worse.|在运营方扩大还车空间之前，通勤者不得不把自行车停在几个街区以外。|A shortage of return spaces caused the problem|Too few bicycles arrived in the morning|More bicycles would solve the problem|根据早高峰满位的现象，向运营方写一封建议邮件。|Until|In spite of|Due to
在线课程|enroll 注册/complete 完成/goal 目标/measure 衡量/intention 意图|A course attracted many people who enrolled for free.~A completion rate may be a poor measure of success when some learners join with the intention of studying only one topic.~The designers began asking learners about their goals.|当一些学习者只打算学一个主题时，结课率可能无法很好地衡量成功。|Evaluation should account for learners' goals|Every learner wanted a certificate|Free courses have no educational value|分析一门网课注册人数多、结课人数少的两种可能原因。|when|despite|regardless of
社区噪声|noise 噪声/average 平均值/brief 短暂的/duration 持续时间/disturb 干扰|A neighborhood reported problems with noise.~Although the daily average remained unchanged, a series of brief sounds disturbed residents who worked at night and slept during the day.~Officials began to record the timing and duration of each event.|尽管日均值没有变化，一连串短促的声响仍打扰了夜间工作、白天睡觉的居民。|A daily average missed an important pattern|Residents reported quieter afternoons|The sounds lasted all day|解释只报告平均值的局限，提出一种补充指标。|Although|Despite|Instead of
长期目标|ambition 抱负/progress 进展/adjust 调整/obstacle 障碍/achieve 实现|A student set an ambitious annual target.~By checking progress every week, she could adjust her plans whenever an unexpected obstacle arose.~She achieved the target despite several changes in her schedule.|通过每周检查进度，她能在意外障碍出现时调整自己的计划。|Regular review helped her adapt|Success required an unchanging schedule|The student abandoned her goal|给半年后的自己写一封信，列出检验进步的证据和调整方案。|whenever|despite|regardless of`;
const concepts = `马原|物质与意识|解题先找客观条件，再看人如何通过实践改造对象。意识具有能动作用，但不能脱离物质条件直接创造现实。|团队先测试设备上限，再调整工序提高产量。这说明什么？|发挥主观能动性要尊重客观规律|意愿可以直接代替实践|规律会随计划自动改变|设备上限是条件，调整工序是实践，产量变化是结果。
马原|实践与认识|实践是认识的来源、发展动力、目的，也是检验认识真理性的唯一标准。阅读能获得间接经验，追根溯源仍来自实践。|两种预测都逻辑自洽，最终以试点结果比较。这突出实践的哪项作用？|检验认识的真理性|提供全部逻辑规则|消除认识的反复性|题目问的是如何判定认识是否正确，注意和认识的来源区分。
马原|联系的条件性|联系具有客观性、普遍性和多样性。分析问题要找出具体中介和条件，不能把时间上的先后当作必然因果。|同一改革在两个地区结果不同，应首先怎样分析？|比较实施条件与作用环节|断言两地没有任何共性|认为先发生的一定是原因|普遍联系不等于任何两个事物直接相连，条件改变会影响结果。
马原|矛盾的普遍性与特殊性|普遍性寓于特殊性之中，并通过特殊性表现出来。具体问题具体分析要求把一般原理同具体情况结合。|试点经验向其他城市推广，保留核心机制并调整细节。这体现什么？|共性和个性的统一|共性脱离个性独立存在|个性之间不可比较|核心机制体现共性，因地制宜体现个性。两者不能相互替代。
马原|主要矛盾和矛盾主要方面|多个矛盾中，主要矛盾对事物发展起决定作用。一个矛盾中，主要方面处于支配地位。先看问题是选重点还是判性质。|一个项目有多项瓶颈，先解决制约整体进度的供电问题。这里要抓什么？|主要矛盾|矛盾的次要方面|所有问题的共同表象|从多对矛盾中选出关键一对，是抓主要矛盾。
马原|量变与质变|量变是质变的必要准备，质变是量变的必然结果。量变达到一定程度才会引起质变，度是保持事物质的数量界限。|一项指标逐渐上升，越过临界点后系统状态发生根本变化。关键词是什么？|度与质变|任何微小变化都是质变|量的积累与质无关|临界点提示数量界限。未越过相应的度，通常仍属量变。
马原|感性认识与理性认识|感性认识反映现象和外部联系，理性认识把握本质和规律。两者相互依赖、相互渗透。|整理大量个案后抽象出共同机制，主要发生了哪次飞跃？|从感性认识到理性认识|从理性认识到实践|从规律到单一现象|从经验材料抽象出本质是第一次飞跃，把理论用于行动才是另一次飞跃。
马原|社会存在与社会意识|社会存在决定社会意识，社会意识具有相对独立性，可能滞后或超前，并能反作用于社会存在。|生产方式变了，一些旧观念仍长期存在。说明什么？|社会意识具有相对独立性|社会意识完全脱离社会存在|观念决定所有物质条件|考点在发展不同步，不能由滞后推出完全独立。
马原|人民群众与社会历史|人民群众是历史的创造者，是社会物质财富和精神财富的创造者，是社会变革的决定力量。个人作用受社会条件制约。|改革中的大量办法来自基层创造，体现了谁的历史主体作用？|人民群众|少数个人独立于社会的意志|脱离实践的抽象观念|基层实践产生方案，强调群众的创造作用，同时不否认个人作用。
马原|商品二因素与劳动二重性|使用价值是商品满足某种需要的属性，价值是凝结在商品中的无差别的人类劳动。具体劳动创造使用价值，抽象劳动形成价值。|把裁缝、木工等不同劳动撇开具体形式考察，所指为何？|抽象劳动|具体劳动|商品的自然属性|题干撇开劳动形式，关注无差别的人类劳动。
马原|社会必要劳动时间|商品价值量由社会必要劳动时间决定。个别生产者提高效率，在其他条件不变时会降低自己的个别劳动时间。|仅一家企业效率提高，社会必要劳动时间不变，单位商品的社会价值量怎样变化？|保持不变|必然减半|必然翻倍|区分个别与社会。全行业劳动生产率变化才可能改变题设中的社会必要劳动时间。
马原|剩余价值生产|绝对剩余价值生产以必要劳动时间不变为条件延长工作日。相对剩余价值生产在工作日不变时缩短必要劳动时间。|工作日仍为八小时，必要劳动从四小时降为三小时，主要属于哪一种？|相对剩余价值生产|绝对剩余价值生产|劳动时间整体缩短|工作日长度不变，剩余劳动由四小时增至五小时。
史纲|近代中国的开端|1840 年鸦片战争是中国近代史的开端。理解社会性质变化时注意逐步二字，重要历史阶段不能压缩为一个时间点。|哪一事件通常用作中国近代史起点？|鸦片战争|辛亥革命|五四运动|将近代史开端与新民主主义革命开端分开记忆。
史纲|辛亥革命的历史位置|辛亥革命推翻清王朝，结束中国延续两千多年的君主专制制度，建立共和政体，但没有完成反帝反封建的历史任务。|关于辛亥革命，哪项表述准确？|结束了君主专制制度|彻底完成了反帝反封建任务|完成了社会主义改造|制度变革的历史意义和革命的局限要分开作答。
史纲|五四运动与建党|1919 年五四运动是新民主主义革命的开端，促进马克思主义在中国传播及其同工人运动的结合。1921 年中国共产党成立。|标志中国新民主主义革命开端的是哪一事件？|五四运动|中国共产党成立|新中国成立|按 1919、1921、1949 串联三个不同性质的节点。
史纲|遵义会议|1935 年遵义会议集中解决当时具有决定意义的军事和组织问题，是中国共产党历史上一个生死攸关的转折点。|长征途中集中解决军事和组织问题的会议是哪次？|遵义会议|中共七大|中共八大|长征和 1935 年构成定位线索。七大召开于 1945 年，八大召开于 1956 年。
史纲|新中国与社会主义制度|1949 年新中国成立，开启从新民主主义向社会主义过渡的时期。1956 年社会主义改造基本完成，社会主义基本制度在我国确立。|社会主义基本制度在我国确立的标志是什么？|社会主义改造基本完成|新中国成立|改革开放开始|区分国家成立与基本制度确立，答题时注明阶段。
史纲|改革开放的历史转折|1978 年党的十一届三中全会作出把党和国家工作中心转移到经济建设上来、实行改革开放的历史性决策。|哪次会议开启了改革开放和社会主义现代化建设新时期？|十一届三中全会|遵义会议|中共七大|将 1978 年的历史转折和 1992 年明确经济体制改革目标区分。
毛中特|实事求是与群众路线|毛泽东思想活的灵魂包括实事求是、群众路线、独立自主。群众路线强调一切为了群众，一切依靠群众，从群众中来，到群众中去。|收集居民意见，集中形成方案，再回到社区检验，最直接体现什么？|群众路线|只从书本出发|照搬外地模式|群众意见经过集中，又回到群众实践，这是题目的直接线索。
毛中特|新民主主义革命的道路|近代中国的具体国情决定了中国革命要走农村包围城市、武装夺取政权的道路。答题要解释道路选择同国情之间的关系。|理解中国革命道路的形成，最重要的方法是什么？|结合当时中国的具体国情|机械照搬其他国家经验|脱离历史条件寻找固定答案|道路选择体现一般理论同具体实践的结合。
毛中特|社会主义改造对象|社会主义三大改造涉及农业、手工业和资本主义工商业。区分改造对象与工业化建设任务。|哪一组完整列出三大改造对象？|农业、手工业、资本主义工商业|工业、交通、教育|农业、国防、科学技术|把改造对象按三类所有制关系记忆。
毛中特|社会主义市场经济|1992 年党的十四大明确我国经济体制改革目标是建立社会主义市场经济体制。计划与市场都是经济手段。|哪次大会明确了建立社会主义市场经济体制的改革目标？|中共十四大|中共八大|中共七大|1978 年开启改革开放，1992 年进一步明确体制改革目标。
习概|中国式现代化|把握人口规模巨大、全体人民共同富裕、物质文明和精神文明相协调、人与自然和谐共生、走和平发展道路五个方面。|改善物质生活的同时建设公共文化空间，最直接对应哪一方面？|物质文明和精神文明相协调|只追求产出增长|只强调人口数量|公共文化服务与物质条件同时改善，先定位材料关键词。
习概|新发展理念|创新、协调、绿色、开放、共享分别强调动力、不平衡、人与自然、内外联动和公平正义等问题。|材料特别强调城乡之间公共服务差距的缩小，若问发展不平衡应着眼何处？|协调发展|开放发展|只扩大生产规模|题干限定不平衡，优先匹配协调。关注成果由谁享有时再看共享。
习概|高质量发展|高质量发展是全面建设社会主义现代化国家的首要任务。分析材料可从创新、效率、结构和民生等角度找证据。|企业降低资源消耗、提高技术含量和产品质量，应怎样概括？|发展质量和效益提升|单纯扩大数量|忽视资源约束|逐项对应材料的技术含量、单位消耗和质量表现。
习概|全过程人民民主|全过程人民民主贯通民主选举、民主协商、民主决策、民主管理和民主监督等环节。分析案例要看参与发生在哪一步。|社区项目实施后居民核查经费使用，最直接属于哪一环节？|民主监督|民主选举|项目立项前的协商|注意时间词实施后和行为词核查。
思法|理想与实践|理想的实现要以现实为基础，通过实践把可能转化为现实。个人理想的实现与社会条件相联系。|怎样让长期目标具有可执行性？|依据现实条件分解为可检验的行动|只设想最后结果|把困难理解为目标毫无意义|目标、条件和行动应形成可检验的链条。
思法|道德与法律|道德和法律都是调节社会关系的规范，两者在形成方式、实施方式等方面不同，也能相互促进。|主要依靠社会舆论、传统习惯和内心信念发挥作用的是哪种规范？|道德规范|仅由国家强制实施的规范|技术参数|看题干描述的作用机制，不要把道德与法律等同。
思法|法治思维|法治思维强调法律至上、权力制约、公平正义、权利保障和正当程序。处理材料题需同时考虑规则、过程和结果。|一项决定作出前给当事人陈述理由的机会，重点体现什么？|正当程序|结果可以取代程序|权力不受约束|陈述机会属于形成决定的过程，重在程序保障。
时政|材料的时点与证据|读时政先标明日期、发布主体、政策对象和适用范围。回到原文区分已实施、试点和拟议。按报考年度大纲补充正式材料。|材料只写部分地区试点，以下哪项概括最稳妥？|在所列地区开展试点|已在全国统一实施|试点证明所有地区结果都相同|范围词决定结论边界。每周从权威发布中自选一则材料，写下来源和日期。`;

export const english = readings.split('\n').map((row) => {
  const [title, raw, source, translation, point, wrong, other, writing, blank, b, c] = row.split('|');
  const words = raw.split('/').map((pair) => pair.split(' '));
  const sentences = source.split('~');
  return { title, words, sentences, translation, point, wrong, other, writing, blank, b, c };
});
export const politics = concepts.split('\n').map((row) => {
  const [module, title, concept, question, point, wrong, other, reason] = row.split('|');
  return { module, title, concept, question, point, wrong, other, reason };
});

function quiz(stem: string, answer: string, alternatives: string[], explain: string, seed: number): Question {
  const index = (seed * 7 + Math.floor(seed / 3)) % (alternatives.length + 1);
  const options = [...alternatives];
  options.splice(index, 0, answer);
  return { stem, answer: index, options, explain };
}
export const languageSets: QuizSet[] = english.map((e, i) => {
  const passage = e.sentences.join(' ');
  const questions = e.words.map(([term, meaning], k) =>
    quiz(
      `在「${e.title}」的语境中，${term} 最合适的意思是？`,
      meaning,
      [1, 2, 3].map((n) => e.words[(k + n) % 5][1]),
      `${term} 在这里表示「${meaning}」。${passage}`,
      i * 5 + k,
    ),
  );
  questions.push(
    quiz(
      passage + '<br><br>Which claim does the passage best support?',
      e.point,
      [e.wrong, e.other],
      `${e.translation} 对照首尾句，文中能支持的结论是「${e.point}」。`,
      i + 21,
    ),
  );
  questions.push(
    quiz(
      passage.replace(new RegExp('\\b' + e.blank + '\\b'), ' ____ '),
      e.blank,
      [e.b, e.c],
      `原文用 ${e.blank}。${e.sentences.find((v) => v.includes(e.blank))} 还原句意：${e.translation}`,
      i + 16,
    ),
  );
  const order = [
    [2, 0, 1],
    [1, 2, 0],
    [1, 0, 2],
    [2, 1, 0],
  ][i % 4];
  const seq = order.map((n, j) => 'ABC'[j] + '. ' + e.sentences[n]).join('<br>');
  const key = [0, 1, 2].map((n) => 'ABC'[order.indexOf(n)]).join(' → ');
  const options = ['A → B → C', 'C → A → B', 'B → C → A', 'C → B → A', 'B → A → C'].filter((v) => v !== key);
  questions.push(
    quiz('按原文的引入、展开、收束顺序排列。<br>' + seq, key, options.slice(0, 2), passage, i + 14),
  );
  return { id: 'english-' + (i + 1), title: '英语一 · ' + e.title, questions };
});
export const theorySets: QuizSet[] = politics.map((p, i) => ({
  id: 'politics-' + (i + 1),
  title: p.module + ' · ' + p.title,
  questions: [quiz(p.question, p.point, [p.wrong, p.other], p.reason + ' ' + p.concept, i + 11)],
}));

export function publicLink(set: string, ref: string) {
  const match = /^(english|politics)-(\d+)$/.exec(set);
  if (!match) return;
  const qi = Number(ref.split('#')[1]);
  const n =
    match[1] === 'politics' ? Number(match[2]) : (Number(match[2]) - 1) * 5 + (qi < 5 ? 1 : qi === 5 ? 2 : 3);
  return { subject: match[1], link: match[1] + '/?n=' + n };
}
