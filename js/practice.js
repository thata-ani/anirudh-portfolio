(() => {
  const section = document.getElementById('practice');
  if (!section) return;
  const stages = [
    { source:'Research', question:'What is happening in the real context?', detail:'Start with evidence about people, their journey and the market around the product.', method:'Research → insight', outcome:'What we learned: the problem is clear enough to explore.', next:'Design the journey →', annotation:'Evidence before assumptions', board:'Research board', status:'4 signals', artifacts:['Observation','Journey map','Competitive review'], methods:['User research','Field observation','Journey mapping','Competitive analysis'] },
    { source:'Experience design', question:'How should the journey work?', detail:'Turn the problem into structure, flows and prototypes that make the idea discussable.', method:'Flow → prototype', outcome:'What changed: the experience has a clear path and hierarchy.', next:'Validate the direction →', annotation:'Structure before polish', board:'Experience model', status:'3 breakpoints', artifacts:['User flow','Responsive frames','Onboarding'], methods:['User flows','Information architecture','Interactive prototypes','Interaction design','Responsive design','Onboarding'] },
    { source:'Validation', question:'Does it work for people?', detail:'Use review and testing to find friction, check assumptions and improve the design.', method:'Test → learn → refine', outcome:'What we learned: evidence decides what changes next.', next:'Prepare the delivery →', annotation:'Compare, test, decide', board:'Validation study', status:'A / B', artifacts:['Usability finding','Accessibility check','A/B comparison'], methods:['Design reviews','Usability testing','Heuristic evaluation','Accessibility','A/B testing','Iteration'] },
    { source:'Delivery', question:'Can Engineering build the intended experience?', detail:'Make behaviour, reusable parts and every feedback state clear through delivery.', method:'Specify → hand off → review', outcome:'Ready to build: the experience is documented and reviewable.', next:'Align the team →', annotation:'Intent survives delivery', board:'Delivery file', status:'Reviewing', artifacts:['Component states','UX specification','Handoff status'], methods:['Design systems','Components','UX documentation','Engineering handoff','Implementation review','Feedback states'] },
    { source:'Design leadership', question:'Can the team move with one understanding?', detail:'Bring disciplines together, make trade-offs visible and help other designers strengthen the work.', method:'Align → guide → decide', outcome:'Shared direction: the team understands the decision and its reason.', next:'Improve after launch →', annotation:'Shared direction', board:'Decision room', status:'Aligned', artifacts:['Workshop','Trade-off','Design critique'], methods:['Cross-functional workshops','Stakeholder alignment','Mentoring junior designers','Roadmap input','Design critique'] },
    { source:'Live product', question:'What should improve next?', detail:'Use product signals, feedback and quality reviews to decide whether to refine, simplify or leave the experience alone.', method:'Measure → learn → improve', outcome:'The loop continues: shipping creates the next source of evidence.', next:'Start again ↺', annotation:'Learn after launch', board:'Product signals', status:'Live', artifacts:['Analytics','Feedback themes','Design QA'], methods:['Product analytics','User feedback','Regional feedback','Design QA','Post-launch iteration'] }
  ];
  const buttons = [...section.querySelectorAll('[data-practice-stage]')];
  let current = 0;
  function show(index) {
    if (index === current && section.dataset.ready) return;
    current = index;
    section.dataset.stage = String(index);
    section.dataset.ready = 'true';
    const stage = stages[index];
    document.getElementById('practice-source').textContent = stage.source;
    document.getElementById('practice-question').textContent = stage.question;
    document.getElementById('practice-detail').textContent = stage.detail;
    document.getElementById('practice-method').textContent = stage.method;
    document.getElementById('practice-outcome').textContent = stage.outcome;
    document.getElementById('practice-next').textContent = stage.next;
    document.getElementById('practice-annotation').textContent = stage.annotation;
    document.getElementById('practice-board-title').textContent = stage.board;
    document.getElementById('practice-board-status').textContent = stage.status;
    document.getElementById('practice-artifact-one').textContent = stage.artifacts[0];
    document.getElementById('practice-artifact-two').textContent = stage.artifacts[1];
    document.getElementById('practice-artifact-three').textContent = stage.artifacts[2];
    section.querySelectorAll('[data-practice-visual]').forEach((visual, i) => { visual.hidden = i !== index; });
    const methods = document.getElementById('practice-methods');
    methods.replaceChildren(...stage.methods.map((method) => {
      const item = document.createElement('li');
      item.textContent = method;
      return item;
    }));
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  document.getElementById('practice-next').addEventListener('click', () => show((current + 1) % stages.length));
  show(0);
})();
