-- ================================================================
-- Pitwall — Seed: Glossary Terms
-- ================================================================

insert into public.glossary_terms (slug, term, short_definition, long_definition, aliases) values

('undercut', 'Undercut',
 'Pitting before a rival to gain track position via fresher, faster tyres.',
 'A strategic move where a driver pits earlier than a competitor. The fresher tyres allow the driver to set faster lap times, and by the time the rival pits, the undercutting driver has built enough of a gap to emerge ahead. Works best when the pit lane time loss is smaller than the time the fresher tyres can recover.',
 array['undercutting']),

('overcut', 'Overcut',
 'Staying out longer than a rival to gain track position through better track conditions.',
 'The opposite of an undercut. A driver stays on track while a rival pits, hoping to extend their stint on worn tyres while the rival loses time in the pit lane. Effective when the pitting driver gets stuck in traffic or when the longer stint tyres maintain competitive pace. More situational than an undercut.',
 array['overcutting']),

('deg', 'Tyre Degradation (Deg)',
 'How quickly a tyre loses performance over laps.',
 'The rate at which a tyre''s rubber wears down and loses grip. High degradation means lap times drop sharply within a few laps, forcing earlier pit stops. Low degradation allows longer stints. Deg is influenced by track surface, temperature, driving style, and compound choice. Teams model deg to plan optimal pit stop windows.',
 array['degradation', 'tyre deg', 'rubber deg']),

('drs', 'DRS (Drag Reduction System)',
 'A moveable rear wing flap that reduces drag to help overtaking.',
 'An aerodynamic system that allows drivers to open a flap in the rear wing to reduce drag and increase straight-line speed by up to 15–20 km/h. It can only be used in designated DRS zones and only when a driver is within one second of the car ahead. Introduced in 2011 to encourage overtaking.',
 array['drag reduction system', 'drs zone']),

('ers', 'ERS (Energy Recovery System)',
 'Hybrid system that harvests energy under braking and deploys it for extra power.',
 'The electrical energy recovery system in modern F1 cars. It consists of the MGU-K (Motor Generator Unit – Kinetic), which recovers energy under braking and deploys it as extra power, and the MGU-H (Motor Generator Unit – Heat, removed from 2026), which recovered energy from exhaust heat. Drivers and engineers manage ERS deployment strategically throughout a lap.',
 array['energy recovery', 'mgu-k', 'ers deployment', 'hybrid system']),

('vsc', 'VSC (Virtual Safety Car)',
 'A procedure that requires all cars to reduce to a set delta time without physically deploying a safety car.',
 'Introduced in 2015, the VSC procedure requires all drivers to reduce their speed to match a target delta time shown on their steering wheel. Unlike the full safety car, cars are not bunched together — gaps are preserved. Used for incidents that require track workers to be present but don''t necessitate fully neutralising the race.',
 array['virtual safety car']),

('sc', 'Safety Car',
 'A physical car deployed on track to neutralise the race and bunch the field.',
 'When a significant incident occurs, the FIA deploys the safety car to lead the field at reduced speed. All drivers must queue behind it and are not permitted to overtake. Gaps between cars are eliminated, making it a significant strategic moment — teams with drivers out of position often pit to take advantage of the neutralisation.',
 array['safety car period', 'sc period', 'full safety car']),

('stint', 'Stint',
 'A continuous stretch of racing on the same set of tyres.',
 'A stint begins when a car leaves the pit lane on fresh tyres and ends when it returns for its next stop. Stint length is a core strategic variable — longer stints degrade tyres more but save pit stop time. Analysts study stint pace to understand true car speed and tyre management quality.',
 array['tyre stint']),

('out-lap', 'Out-lap',
 'The lap driven on cold tyres immediately after leaving the pits.',
 'The lap a driver completes immediately after a pit stop, on fresh but cold tyres. Lap times are usually significantly slower on an out-lap as drivers work to bring tyre temperatures into the optimal operating window. Teams must factor out-lap pace into their undercut/overcut calculations.',
 array['outlap', 'push lap']),

('in-lap', 'In-lap',
 'The lap a driver completes immediately before entering the pit lane.',
 'The lap where a driver manages their tyres carefully before coming into the pits. Drivers sometimes push hard on the in-lap to bank as much time as possible before the stop, or manage carefully to protect worn tyres. In-lap pace affects whether an undercut or overcut is viable.',
 array['inlap']),

('delta', 'Delta',
 'The time difference between a driver and a reference — another car, a lap time, or a target time.',
 'Delta is used in several contexts in F1. A positive delta means the driver is slower than the reference; negative means faster. During VSC periods, drivers must match a target delta displayed on their steering wheel. Analysts use delta to compare lap-by-lap pace between drivers.',
 array['time delta', 'gap delta']),

('dirty-air', 'Dirty Air',
 'Turbulent aerodynamic wake from the car ahead that reduces downforce for the following car.',
 'When a car travels through air that has been disrupted by the car in front, it experiences reduced aerodynamic efficiency. This is called dirty air. The turbulence reduces the downforce generated by the following car''s wings, making it harder to corner and brake at the same speed as the leading car. A primary obstacle to close racing and overtaking on modern F1 cars.',
 array['dirty air', 'turbulent air', 'wake turbulence']),

('free-air', 'Free Air (Clean Air)',
 'Undisturbed air ahead of a car that allows it to generate full aerodynamic downforce.',
 'When a car runs without another car immediately ahead, it travels through undisturbed air and can generate its full designed aerodynamic downforce. Drivers and engineers often say a car "looks after itself" in free air, as lap times are more consistent and tyre degradation is lower without the turbulence from a car ahead.',
 array['clean air']),

('overcut', 'Overcut',
 'Staying out longer than a rival to pass them in the pit stop cycle.',
 'A strategic approach where a driver intentionally delays their pit stop compared to a rival, aiming to build a gap large enough that when both have pitted, the overcut driver emerges ahead. Requires either a significant track position advantage or lower tyre degradation to be viable.',
 array[]),

('pace', 'Pace',
 'A driver or car''s lap time performance level — raw speed.',
 'Pace refers to how fast a car is going relative to others, expressed through lap times. Long-run pace is assessed over a full stint of laps, while single-lap pace is the maximum speed achievable on a flying lap (qualifying). Pace can be relative (faster than the car ahead) or absolute (fastest overall).',
 array['race pace', 'qualifying pace', 'long-run pace']),

('compound', 'Tyre Compound',
 'The specific tyre blend — Soft, Medium, Hard, Intermediate, or Wet.',
 'Pirelli manufactures multiple compounds for each race. Slick compounds (Soft C5–C1, Medium, Hard) are used in dry conditions. Softer compounds offer more grip but degrade faster. Harder compounds last longer but offer less initial grip. Intermediates handle light rain and damp conditions. Full Wets handle standing water.',
 array['soft', 'medium', 'hard', 'intermediate', 'wet', 'tyre compound', 'rubber compound']),

('pit-window', 'Pit Window',
 'The optimal range of laps during which a team plans to make a pit stop.',
 'Teams calculate a window of laps within which stopping is strategically optimal. The window is defined by tyre degradation models and the relative track position of competitors. If a driver pits inside the window, the strategy is on plan; if forced to pit early (e.g. by a safety car), it may be outside the planned window.',
 array['strategic window', 'stop window']),

('graining', 'Graining',
 'Temporary surface blistering of a tyre that reduces grip before recovering.',
 'A phenomenon where small pieces of rubber tear off the tyre surface and reattach in a rough layer, temporarily reducing grip. Unlike permanent degradation, graining can "clear" as the tyre heats further and the rubber wears away. Affects soft compounds on cool tracks particularly. Teams factor it into early-stint pace predictions.',
 array['tyre graining']),

('blistering', 'Blistering',
 'Severe heat damage inside the tyre that causes chunks to break away.',
 'Unlike graining (surface), blistering is heat damage within the tyre body caused by excessive operating temperatures. Large bubbles form and burst, taking rubber with them. Blistering is severe and cannot recover — it forces either early pit stops or significant pace management. A risk when running too hard on the wrong compound.',
 array['tyre blistering']),

('floor', 'Floor',
 'The flat underbody of the car that generates a large portion of aerodynamic downforce.',
 'The floor is the flat underbody surface that runs from front to rear of the car. In ground-effect aerodynamics (reintroduced in 2022), the floor tunnels and shapes airflow to create a low-pressure zone beneath the car, generating significant downforce without adding drag. Floor damage can be catastrophic for performance.',
 array['underbody', 'floor edge', 'ground effect']),

('porpoising', 'Porpoising',
 'Vertical oscillation of a car caused by ground-effect aerodynamics cycling in and out.',
 'A phenomenon reintroduced with the 2022 ground-effect regulations. As a car''s floor generates downforce and the car lowers towards the track, airflow under the floor can stall and be interrupted, rapidly losing downforce and bouncing the car upward before the cycle repeats. Named for the motion''s similarity to a porpoise jumping in and out of water.',
 array['bouncing', 'oscillation'])

on conflict (slug) do update set
  short_definition = excluded.short_definition,
  long_definition = excluded.long_definition,
  aliases = excluded.aliases,
  updated_at = now();
