'use strict';
/* Flower Guy: every word in the game.
   The Director speaks these lines aloud and as subtitles.
   |   a short pause        ||  a long pause
   A line can be a function when it depends on how somebody is playing. */

const by=(touch,keys)=>()=>touchy()?touch:keys;          // different words for thumbs and for keyboards
const knows=(a,b)=>()=>save.aud==2?a:words(b);           // different words for somebody who has done the audition

const SCENES=[
 {slug:'EXT. A MEADOW. MORNING.',name:'The Bee Who Overslept',track:'morning',amb:{birds:.12,wind:.03}},
 {slug:'EXT. A POND. RAIN.',name:'Two Frogs, One Umbrella',track:'rain',amb:{rain:.3}},
 {slug:'EXT. A CLIFF. GOLDEN HOUR.',name:'The Sunflower Who Wouldn\u2019t Turn',track:'golden',amb:{wind:.2}},
 {slug:'INT. UNDER THE MEADOW. DARK.',name:'A Seed Called Maybe',track:'roots',amb:{cave:.3}},
 {slug:'INT. THE STUDIO. LATER.',name:'The Boss We Cut',track:'studio',amb:{studio:.1}},
 {slug:'EXT. NOTHING YET. WINTER.',name:'The One I Didn\u2019t Finish',track:'paper',amb:{hush:.1}},
 {slug:'EXT. A LAKE. MIDNIGHT.',name:'The Mirror',track:'mirror',amb:{night:.12}}
];

const LOADING=['Waking the Director','Painting the sky by hand','Growing the stems','Asking the bee to arrive on time','Casting the snail','Tuning the wind','Rehearsing the frogs','Teaching a fish some manners','Hiding hearts where you will complain about them','Checking that you are real','Nearly'];

const PROLOGUE={
 a:'Is this on?|It\u2019s on. Hello.',
 b:'This is the director\u2019s commentary. Normally I just talk over an empty garden.',
 c:by('There\u2019s a seed down there. Give it a tap.','There\u2019s a seed down there. Give it a click.'),
 d:'That was you.|I felt that.',
 e:'Again. He likes it.',
 f:'Nobody has ever been this nice to a circle.',
 g:'Once more. Gently.',
 h:'There he is.',
 i:by('He can\u2019t see me. But he can see you. Move your finger about.','He can\u2019t see me. But he can see you. Move the mouse about.'),
 j:'Look. He\u2019s looking.',
 k:'From now on he does what you do. You press, he jumps. You stop, he stops.',
 l:'So when I say you, I mean both of you.'
};

/* ---------- what the Director says at particular moments in each scene ---------- */
const LINES=[
{ /* 1. the meadow */
 start:'Scene one. A meadow, early morning. You\u2019re a flower with legs. Try not to think about it.',
 /* the ones that begin with knows() are shorter for somebody who has been to the audition */
 move:by('Put your left thumb anywhere on the left and lean it to the right. That\u2019s walking.','Use the arrow keys. Right is forwards. It\u2019s always right. Nobody knows why.'),
 leap:by('Tap anywhere on the right to jump. Anywhere at all. You can\u2019t miss. I\u2019ve seen people try.','Space to jump. The big one. You know where it is.'),
 left:'Left. Interesting.|There\u2019s nothing on the left. I\u2019d know. I drew it.',
 hearts:'Those are hearts. They make the number go up. You\u2019ll want the number to go up.|I\u2019ve never understood why that works. It just does.',
 bloom:'Did you see that? They opened when you walked past.|I\u2019ve walked past them for years. Nothing.',
 jumped:'You jumped. And you lifted your chin a little, just then. Everybody does.',
 gap:knows('That\u2019s a real hole. There\u2019s no mattress under this one.','That\u2019s a hole. Hold the jump, and your petals will slow you down.'),
 gapdone:by('You tilted the phone. It doesn\u2019t do anything.|Please keep doing it.','You leaned, in your chair. It doesn\u2019t do anything.|Please keep doing it.'),
 gary:knows('There\u2019s Gary. He\u2019s walking to the end of the scene. He set off on Tuesday.','That\u2019s Gary. He\u2019s walking to the end of the scene. He set off on Tuesday.'),
 beetle:knows('That\u2019s a real beetle. No helmet. Land on him anyway, he gets paid per landing.','That\u2019s a beetle. Land on his head. It\u2019s fine, he gets paid per landing.'),
 stretch:knows('Stretch up for those. I\u2019ve seen you do it, so don\u2019t be shy.',by('Now stretch. Push your left thumb up, or hold the button. Long neck.','Now stretch. Hold the up arrow. Long neck.')),
 stretched:'You sat up straighter just then.|Didn\u2019t you.',
 bite:knows('There\u2019s a bell. You know what to do with your face.','See the bell hanging there? Stretch up and bite it.|Yes. With your face.'),
 cracked:()=>save.can.plant?'You know what to do about boards like that.':'Those boards are cracked. There\u2019s nothing you can do about it.|Not yet.',
 bitten:'And he flings himself off a flower with his teeth.|I went to film school for this.',
 bee:'There\u2019s a bee asleep on the job. Go and stand by her.',
 four:'Her name\u2019s Four. She was the fourth bee I drew.|The first three looked like potatoes.',
 points:'Four\u2019s fussing over something. She does that when I\u2019ve hidden a thing badly.',
 spring:'That\u2019s a drum. He\u2019s the stick.',
 fly:'Borrow the butterfly. Now hold jump.|You\u2019re flying. A flower is flying. I was told to get a real job.',
 spot:by('Wait. Is that me in the shot? Back there, by the hay.|Nobody tap on that.','Wait. Is that me in the shot? Back there, by the hay.|Nobody click on that.'),
 bowl:'That snail is not Gary. Land on him. He only knows one song.',
 hive:'That\u2019s Four\u2019s hive. They\u2019ve been out looking for her all morning.',
 hive2:'She isn\u2019t going in.|She\u2019s looking at you.',
 hive3:'All right, Four. I\u2019ll tell them.',
 gift:'She wants to help you jump.|She\u2019s a bee. She can carry about a gram.||She\u2019s going to try anyway.',
 gift2:'She did it.|Don\u2019t say anything. She\u2019ll get embarrassed.',
 garyend:'How did Gary get here before you?',
 finish:'And cut. Lovely.|I only pointed the camera. That was you.'
},
{ /* 2. the pond */
 start:'Scene two. Rain. I had to order this in, so please get properly wet.',
 rain:'You\u2019re a flower. This is the best weather you\u2019ve ever had.|I don\u2019t care for it myself.',
 cliff:()=>save.can.grip?'There\u2019s something at the top of that. And you\u2019ve got the leaves for it now.':'There\u2019s something at the top of that. You\u2019d need a much better grip.',
 frank:'That\u2019s Franklin. He has a date at the pond. He\u2019s been early for about a year.',
 letter:'You\u2019re a postman now. That happened fast.',
 pads:'Lily pads. They hold you for a moment, and then they don\u2019t.|Keep moving. That\u2019s general advice.',
 look:'Look down, in the water. There\u2019s somebody there doing everything you do.|Don\u2019t worry about it yet.',
 frogs:'Frogs. Land on one. It\u2019s the most exciting thing that ever happens to them.',
 swim:'You\u2019re in the water. It\u2019s fine, you float.|Just don\u2019t float near Carol.',
 carol:'That was Carol. She\u2019s a vegetarian.|You see the problem.',
 dragon:'Step on the dragonfly. She knows where she\u2019s going. One of us should.',
 pike:'That\u2019s Carol jumping. She does it for the attention. I respect it.',
 lens:by('Hold on, there\u2019s water on the lens. Could you wipe that? With your finger. On the actual screen.','Hold on, there\u2019s water on the lens. Could you wipe that? Drag the mouse across it.'),
 lensdone:'Thank you.|You just cleaned a camera that doesn\u2019t exist.',
 jo:'And that\u2019s Josephine.|Green. Damp. Perfect.',
 jo2:'It\u2019s a round pond. They\u2019ve been waiting across from each other the whole time.',
 end:'I never wrote those two an ending.|You just carried one across.',
 gift:'They want to give you something. It\u2019s how to fall over properly.|They\u2019re frogs. It\u2019s all they\u2019ve got.',
 gift2:'And everything near you opened.|That\u2019s what happens when you plant yourself somewhere.',
 crack:'Those boards are cracked. Jump, and come down like you mean it.',
 garyend:'Gary\u2019s here. Gary can\u2019t swim. I\u2019m not going to ask.',
 small:'It was only one drop of dew.|But it was the kind that makes you small.',
 boats:'It was the ants\u2019 regatta. Nobody had told him.',
 climb:'When you\u2019re small enough, you can climb the rain.',
 post:'The letter hadn\u2019t shrunk.|That turned out to be useful.',
 big:'And then the sun came out. And the sun is what makes flowers grow.',
 finish:'Cut. Somebody get him a towel.'
},
{ /* 3. the cliffs */
 start:'Scene three. Golden hour. You only get about eleven minutes of this light, so, no pressure.',
 hay:()=>save.can.sun?'That\u2019s only hay. Take a good long run at it.':'That\u2019s only hay. You\u2019d have to hit it at quite a speed, though.',
 leaf:'Don\u2019t get attached to those leaves. It\u2019s autumn. They\u2019re letting go. It\u2019s a theme.',
 wind:'You can\u2019t film wind. So I drew little lines.|That\u2019s all cinema is, really.',
 lift:'Open your petals in that, and see what happens.',
 sun1:'Sunflowers turn to face the sun. That\u2019s just science.',
 sun2:'They\u2019re not facing the sun, though.|Are they.',
 sun3:'They\u2019re facing you. Walk about a bit. Look at that.',
 harold:'See the tall one, right at the top? That\u2019s Harold. The old ones stop turning.|He\u2019s had his back to us for nine years.',
 up:'It\u2019s a long way up. You could stop here. Nobody ever climbs all the way to Harold.',
 gust:'The wind\u2019s going your way. Lean into it.|You are leaning into it. I can tell.',
 top:'Quietly, now. He doesn\u2019t like a fuss.',
 turn:'Oh.||He turned round.',
 turn2:'I had something clever to say here.',
 gift:'He\u2019s been saving that light for nine years. Don\u2019t waste it.|Actually, do. Waste all of it.',
 gift2:'Look at you. You\u2019re a sunset with legs.',
 garyend:'Don\u2019t say anything to Gary. He gets embarrassed.',
 finish:'Cut.|Give me a minute.'
},
{ /* 4. underground */
 start:'Scene four. See that hole? Normally I\u2019d tell you not to fall in the hole.',
 fall:'This is the part of a flower that nobody photographs.',
 over:'You jumped over it.|There\u2019s a whole level down there. I dug it by hand.',
 over2:'That\u2019s as far as the surface goes. I put some boxes there, in case of people like you.',
 dark:'It\u2019s dark because I ran out of sky. Stay near the things that glow.',
 cracked:'More cracked boards. Somebody ought to do something about those.',
 bulbs:'Those light up when you touch them. They\u2019re bulbs.|I\u2019m not sorry.',
 maybe:'Hello. Who\u2019s this?',
 follow:'She\u2019s coming with you.|Go slowly. She\u2019s only got the one foot.',
 bones:'That\u2019s a dinosaur. Wrong game. Leave it.',
 mole:'That\u2019s Keith. He can\u2019t see a thing. He just comes up and hopes.|We have that in common.',
 worm:'This is the underground. Mind the gap between the worm and the wall.',
 worm2:'The next stop is further along.',
 wait:'Everyone down here is waiting to find out what they are.|I try not to think about it.',
 nursery:'This is where they wait. People think they\u2019re dead. They\u2019re not. They\u2019re early.',
 sleepy:'Maybe had fallen asleep.|So he went in after her.',
 dream:'In a dream, you can jump on nothing at all.',
 sheep:'He tried counting the sheep. Then he tried counting on them.',
 moon:'Somebody up there was snoring.|It held his weight, which was a surprise.',
 falling:'And then they were falling.|You know the one. It\u2019s always right before you wake up.',
 awake:'They woke up on the other side of the wall.|Nobody has ever been able to explain that.',
 shaft:'That\u2019s daylight, up there.',
 stand:'Go on. Stand by her.',
 rise:'Hold on to something. You haven\u2019t got hands.|Just think about holding on.',
 back:'You fell back in the hole.|She\u2019s sending the leaf down.',
 dandy:'She\u2019s a dandelion.||Some people would call that a weed.|Nobody tell her.',
 gift:'That\u2019s her hair.|She\u2019s giving you some of her hair.',
 gift2:'Look down. No, don\u2019t look down.|You\u2019re the first flower to do that on purpose.',
 garyend:'Gary. Obviously.',
 finish:'Cut. That\u2019s a flower. I\u2019ve decided. It\u2019s my game.'
},
{ /* 5. the studio */
 start:'Scene five. Back in the meadow. Lovely. Just stay on the path, and don\u2019t go past the big tree.',
 paper:'Those flowers are paper. They open if you pay them.',
 edge:'That\u2019s the big tree. You can stop there.|You can stop. That\u2019s the end of the',
 oops:'Right.|You weren\u2019t supposed to see this.',
 studio:'This is where we keep the game when you\u2019re not looking at it.',
 flip:'Every time you jump, the crew swaps the set round. Every single time.|So please only jump if you mean it.',
 flips:n=>'That\u2019s '+n+' set changes. The crew have asked me to mention it.',
 temp:'Oh. That\u2019s Temp. He\u2019s a placeholder. He was only meant to be here a week.',
 temp2:'He thinks he\u2019s in it now.|Well. I suppose he is.',
 bags:'Look up. Those are sandbags. We did have a safety person, but we cut him.',
 potato:'That\u2019s One, Two and Three.|Be nice. Do not say potato.',
 monitors:'Those are the monitors. That\u2019s you on them.|That\u2019s you, looking at you, on them. Don\u2019t stay too long. The last person\u2019s still there.',
 catwalk:'There\u2019s something on that catwalk. All the way back there.|You\u2019d have to float for ages.',
 board:'And that\u2019s the storyboard. This is the part where you read the storyboard.',
 bosspre:'There\u2019s nothing through here. We had a boss once, but we couldn\u2019t afford him.',
 boss:'Oh no.|Nobody told him he was cut.',
 bosshint:'When his hand is down, climb on it. Then use your head.|I mean that literally. Stretch up and bonk his nose.',
 boss2:'I\u2019m filming it.',
 yes:'Tell him yes.|Jump for yes.',
 waiting:'He\u2019s waiting. Jump for yes.',
 yes2:'Thank you.|He practises that face in the dark.',
 gift:'Weeds only know one thing, but they know it very well.|They don\u2019t let go.',
 door:'That door\u2019s painted on. We ran out of money at the hinges.|You\u2019ll have to go over it.',
 gift2:'He\u2019s watching you climb. He\u2019s so proud. He\u2019s chewing the curtain.',
 garyend:'Gary has a trailer now. I don\u2019t know who signed that off.',
 finish:'Cut. Best boss fight we\u2019ve ever had.|It\u2019s the only one. But still.'
},
{ /* 6. the unfinished page */
 start:'This is the one I didn\u2019t finish.',
 paper:'It isn\u2019t snow. It\u2019s just paper.|I stopped here, one winter, and I didn\u2019t start again for a while.',
 four:'Four\u2019s slowing down. It\u2019s too cold for her. She can ride in your petals.',
 four2:'There. Walk gently.',
 colour:'You\u2019re leaving colour behind you.|How are you doing that?',
 gap:'There\u2019s no floor there. I never drew it.|Wait. Wait there. I\u2019ve got a pencil somewhere.',
 bridge:'There. It\u2019ll hold. Probably.',
 stairs:'Don\u2019t stop. I\u2019m just ahead of you. I\u2019m always just ahead of you. That\u2019s the job.',
 below:()=>save.can.net?'Something\u2019s fallen off the edge of the page, down there.|I\u2019m not saying jump. I\u2019m only saying that I\u2019ve got a pencil.':'Something\u2019s fallen off the edge of the page, down there. I can\u2019t reach it from here.',
 wrong:'Too high. Sorry. Sorry. One second.',
 duck:'That\u2019s not a platform. That\u2019s a duck. I panicked.|Get on the duck.',
 empty:'I didn\u2019t think anyone would get this far. So I told myself it didn\u2019t matter that it was empty.',
 eraser:'What\u2019s that noise?|That\u2019s the eraser. I left it running. Go. Go, go, go!',
 er1:'Don\u2019t look at it. Keep going.',
 er2:'It always does this. It always starts from the beginning.',
 er3:'Nearly. Nearly. Nearly.',
 off:'Got it. It\u2019s off. It\u2019s off.',
 breathe:'You can breathe out now.|You were holding it. I could hear you not breathing.',
 edge:'And that\u2019s the end of the page. There\u2019s nothing past here. I never even drew any air.',
 leap:'Jump.||I\u2019ll catch you.',
 leap2:'Go on. I\u2019ve got the pencil right here.',
 wait:'Wait. Wait, wait, wait.',
 caught:'Got you.||I\u2019ve always got you. I should have said that earlier.',
 dawn:'It\u2019s getting light.',
 fourup:'She\u2019s moving.|Four?||There she is.',
 garyend:'I drew Gary first, you know. Before anybody.|I needed someone who would wait.',
 finish:'Cut.|That\u2019s finished. I finished it.||We finished it.'
},
{ /* 7. the mirror */
 start:'Last scene. A lake at midnight, so still that you can see yourself in it.|That\u2019s the idea. That\u2019s the whole idea.',
 steps:'Some of the steps are missing up here. But look down. They\u2019re all there in the reflection.',
 glint:'There\u2019s something up there that\u2019s only in the water.',
 frames:'I kept your outtakes. Every one. I had them framed.',
 noframes:'You hardly fell at all. I had to hang up empty frames.',
 stop:'Stop a second.',
 didnt:'He didn\u2019t stop.',
 follow:'Follow yourself. He\u2019s been here before.',
 ring:'There\u2019s a ring in the water. Jump in.|I know. You\u2019ve spent the whole game not falling into things. Once, for me.',
 under:'Now you\u2019re the reflection. And somebody up there is doing everything you do.',
 over:'And back. Did your stomach go? Mine went.',
 s1:()=>'You\u2019ve jumped '+save.stats.jumps.toLocaleString('en')+' times. That was your '+(touchy()?'thumb':'finger')+'. Nobody ever thanks the '+(touchy()?'thumb':'finger')+'.',
 s2:()=>'You\u2019ve opened '+save.stats.blooms.toLocaleString('en')+' flowers. You didn\u2019t have to. The doors open either way.',
 s3:()=>save.stats.still<4?'You never stood still. Not once. It\u2019s all right. I did some for you.':'You stood still for '+spoken(save.stats.still)+', all together. I liked those bits.',
 s4:()=>{const n=save.stats.falls+save.stats.takes;return n?'You fell '+plural(n,'time')+'. You got up '+plural(n,'time')+'. I did the sums twice.':'You never fell. Not once. I\u2019m a little worried about you.'},
 mark:'That\u2019s your mark. Stand there.',
 last:'There\u2019s one more thing to press.|And it\u2019s nothing.',
 letgo:'Let go. Both hands. I\u2019ll wait.',
 no1:'That\u2019s a button.',no2:'That\u2019s also a button.',no3:'I can do this all night. I\u2019m a recording.',
 still:'There.||He\u2019s still here. You\u2019re not touching anything, and he\u2019s still here.',
 b1:'All he ever needed was a bit of light, and somebody looking.',
 b2:'That was you. The whole time.|You were him, and you were the light. You can be both. I checked.',
 pals:'Look who came.',
 garyend:'Gary.||You made it.',
 found:n=>n?'You found me '+plural(n,'time')+' out of seven, you know. In the background.|It\u2019s all right. I\u2019m easy to miss.':'I was in it too, you know. In the background. Every scene.|It\u2019s all right. I\u2019m easy to miss.',
 t1:'You kept finding me. In the background. All seven times.|I\u2019m not supposed to be in it.',
 t2:'A cactus can go years without anybody checking on it.|People say that like it\u2019s a compliment.',
 t3:'What\u2019s that? There\u2019s something on my head.',
 t4:'Oh.||Oh no. That only happens one night a year.',
 t5:'It\u2019s midnight. Isn\u2019t it.||Thank you for looking.',
 cut:'And, cut.',
 after:'You\u2019re still here.|The game\u2019s over. You can put it down. He\u2019ll be fine.',
 after2:'Same time tomorrow?'
}];

/* The story: what he says when the commentary is set to "Story only". It is what somebody needs to know, and what the tale can't do without.
   Everything else in here is commentary, and is only heard by people who ask for all of it */
const MAIN=['start move bee four gift2','start frank small boats climb post big gift2','start harold gift2','start fall follow sleepy dream sheep moon falling awake stand back gift2','start flip temp bosshint waiting door gift2','start four four2 colour gap eraser dawn','start follow ring s2 s4'].map(s=>s.split(' ')),TEACH=['leap','gap','stretch','bite'];
/* the few reactions that explain something that just happened, or answer the player */
const VITAL=['bridge','spare','sewn','news','daily','every','note','notforsale','allgrown'];

/* what the people in the scenes say, in speech bubbles */
const BUBBLES={
 frank:['She said, meet me at the pond.','Have you seen her?','Green. Damp. Perfect.','Would you give her this?'],frank2:['Any luck?'],bigfrank:['YOU LOOK VERY FAR AWAY.','IS SHE SMALL TOO?'],
 jo0:['He said, meet me at the pond.','I\u2019ve BEEN at the pond.'],jo:['This is from Franklin?','There are two SIDES?'],
 harold:['There you are.'],
 maybe:['Are you a flower?','What\u2019s it like?','I\u2019m a seed.','I don\u2019t know what kind.','What if I\u2019m the wrong kind?'],
 dreamall:['I\u2019m ALL OF THEM!'],dreamt:['I had the best dream.','I was everything.','Which one was me?'],
 maybe2:['I\u2019m scared.','Stand with me?'],maybe3:['What am I?'],maybe4:['I\u2019m a FLOWER!'],
 temp:['Hi! I\u2019m a tree!','I\u2019m going to be a tree.','Is this the game?','Am I in it?'],
 weed:['AT LAST! A PLAYER!','I HAVE REHEARSED FOR NINE YEARS!','PREPARE TO BE...','LINE?'],
 weed1:['OW! YES! JUST LIKE THE SCRIPT!'],weed2:['YOU\u2019RE SO GOOD! IS ANYONE FILMING THIS?'],weed3:['Was I scary?'],weed4:['HE SAID YES!'],weed5:['I\u2019LL TEACH YOU HOW TO HOLD ON!'],frogs:['We made you a dance.','It\u2019s mostly falling.'],harold2:['Take some of this.'],maybe5:['Have some fluff!'],
 potato:['bzz?','bz.','BZZ!'],
 gary:['...']
};

const SPOT=[
 by('You tapped on me.|Fine. Yes. I\u2019m a cactus. We don\u2019t have to make it a thing.','You clicked on me.|Fine. Yes. I\u2019m a cactus. We don\u2019t have to make it a thing.'),
 'Yes, hello. It\u2019s very wet. Please don\u2019t wave.',
 'I\u2019m painting the view. It isn\u2019t going well. You\u2019re in most of it.',
 'This is where I live. Between scenes. You could have knocked.',
 'I\u2019m working.|Is that what the back of my head looks like?',
 'That\u2019s me, before I\u2019d decided what I was.',
 'I\u2019m not up there. You\u2019d only find me if you looked down.|You looked down.'];
const SPOTALL='That\u2019s all seven. Nobody has ever looked that hard.|For me, I mean.';
const REELSAY=[
 'All right. I did leave one thing there.|That\u2019s a deleted scene. I was saving it for somebody nosy.',
 'A deleted scene. It was floating. Like most of my ideas.',
 'You went all that way for a deleted scene. It isn\u2019t even finished. Take it.',
 'I buried that one. I thought buried meant buried.',
 'That\u2019s not deleted, that\u2019s just misplaced. Give it a good home.',
 'That\u2019s the only page from that winter. Keep it flat.',
 'That\u2019s the last one. It\u2019s about me. Read it when I\u2019m not here.'];

/* ---------- reactions: used once each, in order, whenever something happens ---------- */
const spoken=s=>s<90?plural(Math.round(s),'second'):plural(Math.round(s/60),'minute');
const POOL={
 idle:[
  'You\u2019ve stopped. So has he. He thinks you\u2019re thinking.',
  'Check your shoulders. They\u2019re up by your ears.|Drop them.|There. He dropped his.',
  'Nothing\u2019s wrong. He\u2019s only standing there because you are.',
  'Blink.|He blinked too. That was the two of you.',
  'Are you looking at the view? Thank you. It took ages.',
  'If you\u2019re waiting for me to say something, this is it.',
  'He\u2019s looking right at you. I never told him to do that. That\u2019s just where his face is.',
  'Unclench your jaw.|He hasn\u2019t got one. But I felt him relax.'],
 idle2:[
  by('Did you put me down? Is this the inside of a pocket?','Did you go and make a drink? You can say.'),
  'He\u2019s sat down. He does that when it\u2019s just me.',
  'Somewhere there\u2019s a person who was playing a game about a flower. I wonder how they are.'],
 idleback:['There you are. We didn\u2019t move anything.','Oh, good. I\u2019d started talking to Gary.'],
 fall:[
  'And cut. Lovely fall. We\u2019ll go again.',
  'You said something just then. Out loud. I heard it.',
  'That\u2019s a hole. We put those in on purpose.',
  'I kept that one. For later.',
  'And down he goes. And down you go. How did your stomach feel?',
  'Good. Now we know where the floor isn\u2019t.',
  'He trusts you completely, you know. I just think you should be aware of that.',
  'That was the good take, too.',
  'The falling was perfect. It\u2019s the other bit.',
  'Nobody saw that. Except me. And you. And him.'],
 samehole:['You and this hole. I should leave you two alone.','It\u2019s the same hole. It hasn\u2019t moved. I checked.','I could draw something over it. You\u2019d never forgive either of us.'],
 bridge:['All right. I\u2019m drawing something over it.|We\u2019ll never speak of this.','There. It\u2019s called a bridge. Nobody saw me do that.','I\u2019ve got plenty of pencil. Don\u2019t worry about it.','Another one. I\u2019m starting to enjoy these.'],
 spare:['I\u2019ll stand underneath this time.','Go on. I\u2019m underneath. I\u2019ve got the pencil.','Still here. Still underneath.'],
 sewn:['I\u2019ve sewn on an extra petal. Don\u2019t tell anyone.','And one more. You\u2019re mostly petal now.'],
 news:['You were gone, so I built a greenhouse. And I\u2019ve lost my sketchbook. If you find it, don\u2019t.','We did some work on the place while you were away. He helped. That\u2019s why it took so long.'],
 note:['You did the note. Nobody does the notes.','That was my note. I wrote it on a napkin, and you did it.','Note done. I\u2019ve put a tick next to it. I enjoyed that very much.','You read the note, and then you did the note. I may have to sit down.'],
 daily:['He saved those for you.|He wanted me to say that they were from me.','You came back. There\u2019s a small payment for that.','More hearts. I don\u2019t know where he gets them. I\u2019ve stopped asking.','You\u2019re becoming a habit. A good one, like stretching.'],
 every:['That\u2019s one hundred percent. That\u2019s everything there is.||Do you want to see the airing cupboard?'],
 take:[
  n=>'Take '+n+'. He\u2019s fine. He\u2019s an actor.',
  n=>'Take '+n+'. I love the energy. Let\u2019s keep the petals on.',
  n=>'Take '+n+'. Stay in it. You\u2019re still him.',
  n=>'Take '+n+'. Same again, but alive.',
  n=>'Take '+n+'. Hitchcock would have stopped at '+(n-1)+'.',
  n=>'Take '+n+'. You know what they call this many takes? Wanting to.'],
 onepetal:['One petal. That\u2019s not a flower, that\u2019s a stick with opinions.','One petal left. He loves me. He loves me not. Be careful.'],
 regrow:['The petal\u2019s back. You feel a bit better. Don\u2019t you. Physically.','Look at that. Good as new. Both of you.'],
 beetle:['He was just walking.','You walked into a beetle. In your defence, he also walked into you.'],
 wasp:['Wasps. I didn\u2019t draw those. They just come.','He\u2019s not angry with you. He\u2019s a wasp. It\u2019s general.'],
 thorn:['Those are thorns. You of all people should know about thorns.','Brambles. I wrote please watch your step, but in very small writing.'],
 spider:['She lives there. You sort of burst in.','She drops down when you walk under. I\u2019d do the same.'],
 mole:['That was Keith saying hello.'],
 bag:['Sandbag. That\u2019s a real one, too. We spent money on that.'],
 jumpy:['There\u2019s nothing to jump over. You just like it.','You\u2019re only doing that because it\u2019s nice. Good.'],
 longneck:['You keep looking up. There\u2019s nothing there.|I looked too, after you did.'],
 back:['You\u2019re going back. Did you forget something? Did I?','You went back for one heart. One. I respect that.'],
 gold:[
  'A golden heart. I hid that. I was very smug about it.',
  'You found it. I had a whole speech ready in case you didn\u2019t.',
  'You looked where there was nothing. That\u2019s most of the trick to everything.',
  'How did you even see that?',
  'That one was hard. I made it hard. Well done for ignoring me.',
  'That\u2019s another one. He keeps them somewhere. I\u2019ve never asked.'],
 chain:['You\u2019re humming along with it.|You are. It\u2019s all right.'],
 hum:['The music gets bigger when more flowers are open. That\u2019s not me. That\u2019s you.'],
 rush:['You haven\u2019t stopped to look at anything yet.|It\u2019s all right. Some of it only took me a month.'],
 poke:['You touched him.|He felt that. Probably.','Stop poking him.|He says don\u2019t stop.'],
 look:[by('He\u2019s watching your finger.|So am I.','He\u2019s watching your mouse.|So am I.'),'You point, he looks. Nobody ever taught him that.|Nobody taught you, either.'],
 fingerbloom:['You opened that one yourself. From out there.|He didn\u2019t even have to walk.'],
 sky:['You\u2019re playing the sky.|I didn\u2019t write that. Keep it in.'],
 others:['Hold on. There\u2019s another one of you.|In another tab. Don\u2019t make eye contact.','You\u2019ve got me open twice. I can hear myself.'],
 battery:[n=>'You\u2019re down to '+n+' percent.|He\u2019s never felt better. I just thought you should know.'],
 offline:['You\u2019ve lost the internet.|He hasn\u2019t noticed. He\u2019s a flower.'],
 squash:['Stop squashing the window. He\u2019s in there.'],
 rightclick:['That\u2019s the other button. There\u2019s nothing in it.'],
 mirrorcut:['This is the mirror cut. Everything\u2019s the other way round.|You\u2019re the right way round. Probably.','Left is forwards now. It took them nine years to notice.','You\u2019re getting good at this. Your other left.'],
 echo:['See the see-through one? That\u2019s you. From last time.|Don\u2019t stare. You\u2019ll put yourself off.'],
 echoahead:['You\u2019re behind yourself. Try not to take it personally.','You\u2019ve gone on without you.'],
 echobehind:['You\u2019re ahead of yourself. People have said that about you before.','You left yourself back there. You\u2019ll catch up.'],
 boost:['Buzz.|That was both of you.'],
 sunrun:['There it is. You\u2019ve caught the light. Don\u2019t stop.'],
 bowled:['You went straight through him.|He\u2019s telling everyone.'],
 wall:['You\u2019re holding on to a wall. With leaves.|I\u2019m not going to question it.'],
 caught:['Got you.','And again. I\u2019m quite fast, when I want to be.','I drew that one with my eyes shut.'],
 planted:['Everything heard that.'],
 buy:['He says thank you. Not out loud.','You\u2019ve grown. I mean that. Look, there\u2019s a pot.','Hearts well spent. What else were you going to do, keep them?','He\u2019s putting that in the jar. It takes him a while.','That one\u2019s been waiting for somebody to pick it.','Good choice. He\u2019d have said that about any of them.'],
 poor:['Gary\u2019s looking at you. He isn\u2019t judging. He\u2019s just slow to look away.','Not enough hearts. That sounds sadder than it is.'],
 allgrown:['That\u2019s everything. You\u2019ve grown all of it.|He\u2019s going to need a bigger greenhouse.'],
 notforsale:['I\u2019m not for sale.|How much were you going to offer, though?','I just come here for the light.'],
 pokegary:['Don\u2019t rush him.'],
 paused:[n=>'You paused. We all held very still.',n=>plural(Math.round(n),'second')+'. He didn\u2019t breathe.',n=>'Welcome back. Everybody\u2019s exactly where you left them. That\u2019s the nice thing about us.'],
 away:['You left. It\u2019s all right. I just want you to know it went dark in here.','You went and looked at something else. Was it as strange as this?','Back again. Whatever that was, it wasn\u2019t a flower.'],
 quiet:['You\u2019ve turned me down. That\u2019s fine. You\u2019re reading this instead.|In whose voice, though?|That\u2019s your voice. You\u2019re the director now.'],
 reading:['You\u2019re reading this in your own voice, you know.|So which one of us is talking?'],
 rotate:['You turned the whole world on its side. Give us a moment. Gary fell over.'],
 breath:['You can let that breath out now.','You held your breath over that one. So did he.'],
 clean:['Not a scratch. Was it too easy? Don\u2019t answer that.'],
 allbloom:['Every flower in the scene. Every single one. They\u2019ve never all been open before.|I\u2019m going to need a second.'],
 speed:['That was fast. I spent a week on that hill.'],
 linkedin:['You came here from LinkedIn. So this counts as work.|Good. We\u2019re networking.'],
 dizzy:['Pick a side. Left or right. I\u2019m getting seasick.']
};
/* ---------- the moves his friends give him ---------- */
const GIFTS={
 boost:{petal:'Four\u2019s yellow petal',name:'A push in mid-air',from:'From Four, who believes in you',how:by('Tap jump again in the air','Press Space again in the air')},
 plant:{petal:'The frogs\u2019 blue petal',name:'Plant yourself',from:'From Franklin and Josephine',how:by('In the air, pull the stick straight down','In the air, press the down arrow'),more:'Flowers nearby open. Jump as you land to go very high.'},
 sun:{petal:'Harold\u2019s orange petal',name:'Golden hour',from:'From Harold, who saved it for you',how:'Keep running and you catch the light',more:'Nothing small can stop you.'},
 fluff:{petal:'Maybe\u2019s white petal',name:'A bit of fluff',from:'From Maybe\u2019s own head',how:by('Hold jump. You float much further','Hold Space. You float much further')},
 grip:{petal:'The Weed\u2019s red petal',name:'The Weed\u2019s grip',from:'From the Weed, with both hands',how:by('Lean into a wall to hold on. Tap jump to climb','Lean into a wall to hold on. Press Space to climb')},
 net:{petal:'A violet petal',name:'The pencil',from:'From me',how:'If you fall, I\u2019ll draw a line under you',more:'Once between marks. I can\u2019t be everywhere.'}
};
/* ---------- the dances: one for every color of petal. What they are called, and what they do ---------- */
const DANCES={
 pink:['The Wiggle','Flowers open all around you, and pay you for it'],
 yellow:['The Waggle','Every heart you can see comes to you'],
 orange:['The Fever','Nothing can hurt you for a while'],
 red:['The Stomp','Everybody small falls over'],
 violet:['The Statue','The whole world stands still, except for you'],
 blue:['The Splash','One enormous jump'],
 white:['The Twirl','You can fly, for as long as you hold jump']
};
/* the ones he was born with */
const BASICS={
 walk:{name:'Walk',how:by('Left thumb anywhere on the left, then lean','Left and right arrows')},
 jump:{name:'Jump',how:by('Tap anywhere on the right','Space')},
 float:{name:'Float',how:by('Keep holding jump','Keep holding Space')},
 stretch:{name:'Stretch',how:by('Push the left thumb up','Hold the up arrow')},
 bite:{name:'Bite a bell',how:by('Stretch up under a bell','Hold the up arrow under a bell')}
};
const words=x=>typeof x=='function'?x():x;

/* ---------- seven postcards that nobody passed on. Each is in the scene that it sounds like ---------- */
const CARDS=[
 'I\u2019ve had to go to my sister\u2019s. It\u2019s only for a few weeks. Don\u2019t let the bees boss you about.',
 'It\u2019s rained all week. There are two frogs here who shout at each other across the pond. I think it\u2019s love.',
 'My sister\u2019s got a sunflower who won\u2019t face the sun. I told him, suit yourself, I\u2019m not offended.',
 'I found a seed in my coat pocket. No idea what it is. I\u2019ve planted it anyway. I\u2019ve called it Maybe.',
 'I\u2019ve joined a theatre group. I\u2019m a tree. I was only meant to be a tree for a week.',
 'It\u2019s snowed. I was going to draw you something, but I ran out of page, so it\u2019s only a duck.',
 'I\u2019m coming home. Leave the radio on, so I can tell which window is yours. Is he still on the glass? He always looked as if he knew something.'
];
const CARDFOR=['plant','grip','sun','plant','fluff','net','boost'];           // the move that each hiding place needs
const CARDHINT=['Under some cracked boards','At the top of something steep','Behind some hay','Under some cracked boards','On a catwalk, a long float away','Off the edge of the page','Only in the water'];
const CARDSAY=['That\u2019s a postcard. It\u2019s addressed to me.||Iris. I never knew her name.','Another one.||I thought she\u2019d stopped. She hadn\u2019t stopped.','Hold on. That\u2019s what this scene\u2019s about.||I drew it years ago. I\u2019d never read that.','They must have come through the door. All of them.|I can\u2019t see the door from here.','Nine years of post, and nobody to hold it up for me.|Thank you for holding it up.','Read me the last line again.|No, it\u2019s fine. I\u2019ve got something in my eye. It\u2019s a spine. I\u2019ve got a spine in my eye.','That\u2019s all of them.||She\u2019s coming home. Is my hat straight?'];

/* ---------- the greenhouse ---------- */
const SHED={
 first:'This is Gary\u2019s greenhouse. He got here before you. Obviously.|Hearts are money in here. Pick something, and he\u2019ll grow it for you.',
 petals:{name:'Another Petal',what:'One more petal. One more mistake.'},
 scent:{name:'Sweeter Scent',what:'Hearts come to you from further away.'},
 neck:{name:'Longer Neck',what:'You can reach higher.'},
 float:{name:'Wider Petals',what:'You come down more slowly.'},
 roots:{name:'Quick Roots',what:'Lost petals grow back sooner.'},
 legs:{name:'Stronger Legs',what:'You run faster and jump higher.'},
 bee:{name:'Four\u2019s Lunch',what:'She pushes harder, and naps less.'},
 net:{name:'Another Pencil',what:'I can catch you one more time.'}
};

/* reached once, when a total passes a number */
const COUNTS={
 jumps:{100:by('That\u2019s one hundred jumps. Your thumb would like a word.','That\u2019s one hundred jumps. That\u2019s one finger, one hundred times.'),400:'Four hundred jumps. Some of those were just for fun. I could tell.',1000:'One thousand jumps. In a real garden that would be a problem.'},
 blooms:{60:'That\u2019s sixty flowers open. They were shut when I came through.',200:'Two hundred flowers. I\u2019ve stopped pretending that\u2019s me.',450:'Four hundred and fifty. You\u2019re basically weather.'},
 minutes:{12:'That\u2019s twelve minutes. You could have learned a chord.',28:'Twenty eight minutes with a flower. I\u2019m not judging. I\u2019ve done nine years.',50:'Fifty minutes. Drink some water. He would.'}
};
/* said once per visit, depending on the real time where the player is */
function hourLine(){
 const d=new Date(),h=d.getHours(),day=d.toLocaleDateString('en',{weekday:'long'}),wk=d.getDay()%6!=0,t=d.toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'});
 if(h<5)return'It\u2019s '+t+' where you are. I won\u2019t tell anyone.';
 if(h<9)return'It\u2019s early. You\u2019re up with the flowers.';
 if(h<12)return wk?'It\u2019s '+day+' morning. Does somebody think you\u2019re working?':day+' morning, and you chose this. Good.';
 if(h<14)return'Is this your lunch? Don\u2019t get crumbs on him.';
 if(h<17)return wk?'It\u2019s '+day+' afternoon. I\u2019m sure that email can wait.':day+' afternoon. There\u2019s a real garden out there somewhere. This one\u2019s warmer.';
 if(h<21)return'Good evening. Thank you for choosing a flower over the television.';
 return'It\u2019s late. One scene, you said. I heard you.';
}
function backLine(ms){
 const m=ms/6e4,d=Math.round(m/1440);
 if(m<20)return'Back already. He hadn\u2019t even put his petals down.';
 if(m<1440)return'You came back. He pretended not to notice.';
 return plural(d,'day')+'. He counted. I told him you were busy.';
}

/* what he thinks of how far you've got, from hardly started to everything */
const REST=['You\u2019ve seen the front garden. There\u2019s a back garden.','You\u2019re getting mud on your shoes. That\u2019s how I know it\u2019s going well.','That\u2019s about half. People usually stop at half. Look at you.','There isn\u2019t much of this left that you haven\u2019t trodden on.','You\u2019ve nearly got all of it. I\u2019m a bit worried about what we\u2019ll do afterwards.','That\u2019s all of it. I checked twice.'];

/* ---------- one small note a day, out of things the game counts anyway: how many, and what to do ---------- */
const NOTES={
 blooms:[40,'Open 40 flowers'],
 hearts:[90,'Pick up 90 hearts'],
 bites:[8,'Bite 8 bells'],
 bops:[6,'Bounce on 6 heads'],
 float:[30,'Float for 30 seconds'],
 jumps:[90,'Jump 90 times'],
 still:[20,'Stand still for 20 seconds'],
 wraps:[2,'Finish 2 scenes'],
 whole:[1,'Finish a scene without losing a petal']
},NOTEPAY=30;

/* ---------- the scrapbook ---------- */
const FLOWERS={
 daisy:['Daisy','The name comes from \u201Cday\u2019s eye\u201D. It shuts at night and opens in the morning.'],
 poppy:['Poppy','Its seeds can wait in the ground for decades until somebody disturbs the soil.'],
 tulip:['Tulip','Keeps on growing after it has been cut. It bends towards the light in the vase.'],
 cornflower:['Cornflower','Used to be a weed in every cornfield. Now people plant it on purpose.'],
 buttercup:['Buttercup','The petals work like mirrors. That\u2019s why your chin goes yellow.'],
 iris:['Yellow iris','Stands in water all its life and cleans it.'],
 kingcup:['Marsh marigold','Happy with wet feet. One of the first to open in spring.'],
 forgetmenot:['Forget-me-not','The buds are pink. They change their mind as they open.'],
 waterlily:['Water lily','Opens in the morning, closes in the afternoon, does nothing else.'],
 sunflower:['Sunflower','Young ones follow the sun across the sky. Old ones stop, and face east.'],
 cosmos:['Cosmos','Named after the Greek word for order, because the petals are so evenly spaced.'],
 lavender:['Lavender','Bumblebees get through it faster than honeybees. Longer tongues.'],
 foxglove:['Foxglove','Opens from the bottom up. Poisonous, and also a heart medicine.'],
 bulb:['Bulb','A flower that has packed its own lunch and gone to bed.'],
 dandelion:['Dandelion','Every yellow petal is a whole flower. There can be two hundred on one head.'],
 paperrose:['Paper rose','Made of paper. Opens on cue. Has an agent.'],
 snowdrop:['Snowdrop','Makes its own antifreeze and pushes up through frozen ground.'],
 crocus:['Crocus','Closes when it\u2019s cold. Opens again as soon as the sun comes out.'],
 aconite:['Winter aconite','Blooms in the snow, in January, when nobody\u2019s looking.'],
 moonflower:['Moonflower','Opens at dusk, so quickly that you can watch it happen.'],
 bluebell:['Bluebell','A bluebell wood takes years to settle in. Please walk round them.'],
 primrose:['Evening primrose','Waits all day, then opens in about a minute for the moths.'],
 nightphlox:['Night phlox','Looks like nothing by day. After dark it smells of honey.'],
 queen:['Queen of the night','A cactus. Blooms for one night only, around midnight.']
};
const FRIENDS={
 four:['Four','The fourth bee. Fusses over secrets. Sees off a wasp, then needs a sit down.'],
 gary:['Gary','A snail. Always there before you.'],
 dot:['Dot','A ladybug. Gives petals back. Won\u2019t say where she gets them.'],
 flutter:['The butterfly','Lends her wings to strangers.'],
 franklin:['Franklin','A frog. Early for everything, on the wrong side of the pond.'],
 josephine:['Josephine','A frog. Green. Damp. Perfect.'],
 carol:['Carol','A fish. Vegetarian. Spits things out if they complain.'],
 duchess:['Duchess','A dragonfly. Knows the way. Won\u2019t say how.'],
 harold:['Harold',t=>'A sunflower. Stopped turning nine years ago. Started again on a '+new Date(t).toLocaleDateString('en',{weekday:'long'})+'.'],
 maybe:['Maybe','A seed, and then a dandelion. Nobody tell her the other word.'],
 worm:['The 8:15','An earthworm. Never late, because nobody checks.'],
 keith:['Keith','A mole. Comes up and hopes.'],
 temp:['Temp','A placeholder. Going to be a tree.'],
 potatoes:['One, Two and Three','Early bees. Do not say potato.'],
 weed:['The Weed','The boss we cut. Extremely scary. He asked me to write that.'],
 duck:['The duck','Not a platform.'],
 iris:['Iris','She looked after the garden. She never stopped writing. Nobody passed it on.'],
 director:['The Director','A cactus. Not in the game.']
};
const REELS=[
 ['He could talk','In an early version, he could talk. He only ever said one thing, which was, \u201CHello? Is somebody there?\u201D It made everyone sad at lunch, so we took it out.'],
 ['Carol\u2019s cookbook','Carol the fish had a cookbook. Every recipe in it began, \u201CFirst, be patient.\u201D'],
 ['Harold\u2019s audition','Harold read for the lead. He was very good. He asked if he could do it facing the other way.'],
 ['The sign','There used to be a sign by the hole that said DO NOT JUMP IN. Everybody jumped in. We took the sign away, and people stopped. I still think about that.'],
 ['Bees one to three','Bee One looked like a potato. Bee Two looked like a potato who had heard about bees. Bee Three was very close. Four was the first one who looked back.'],
 ['That winter','There is no footage from that winter. There is one page with a flower drawn on it. Then the same flower again, a bit better, forty times.'],
 ['The chair','A cactus can go two years without water. People hear that and they stop checking. It\u2019s a compliment, I think.']
];
const AWARDS={
 newcomer:['Best Newcomer','Finish a scene'],
 onetake:['One-Take Wonder','Finish a scene without a single cut'],
 nosy:['Nosy','Find a deleted scene'],
 bloom:['In Full Bloom','Open every flower in a scene'],
 pitch:['Perfect Pitch','Catch 15 hearts in one go'],
 teeth:['Serious Teeth','Three flings without landing'],
 bowling:['Flash Mob','Get three bugs to join in with one dance'],
 stunts:['Does Their Own Stunts','Fall ten times'],
 method:['Method Acting','Stand perfectly still for thirty seconds'],
 thumb:['Thumb of the Year','Jump 1,000 times'],
 listener:['Good Listener','Hear the Director out 120 times'],
 overtime:['Overtime','Play for half an hour'],
 archive:['Archivist','Find all seven deleted scenes'],
 fan:['Fan Club','Find the Director in all seven scenes'],
 gold:['Heart of Gold','Find all 21 golden hearts'],
 wrap:['That\u2019s a Wrap','Finish the game'],
 every:['Nothing Left','Find and grow and finish absolutely everything'],
 post:['Special Delivery','Find all seven postcards'],
 part:['You Got the Part','Pass the audition'],
 grow:['Green Fingers','Grow something in the greenhouse'],
 thumbs:['Full Bloom','Grow something as far as it goes'],
 garden:['Head Gardener','Grow everything in the greenhouse'],
 mirror:['The Other Left','Finish a scene in the mirror cut']
};
/* petals to wear: how they are earned */
const PETALS={
 rose:['His own',()=>1,''],
 daisy:['Daisy',()=>goldTotal()>=3,'3 golden hearts'],
 sun:['Harold\u2019s',()=>goldTotal()>=6,'6 golden hearts'],
 corn:['Cornflower',()=>goldTotal()>=9,'9 golden hearts'],
 autumn:['October',()=>goldTotal()>=12,'12 golden hearts'],
 moon:['Midnight',()=>goldTotal()>=16,'16 golden hearts'],
 paper:['Unfinished',()=>!!save.lv[5]?.done,'Finish scene six'],
 potato:['Potato',()=>!!save.done,'Finish the game'],
 gold:['Solid gold',()=>goldTotal()>=21,'All 21 golden hearts']
};
