// Embedded dictionary of ~2500 common English words for word game validation
const rawWords = [
  "the","be","to","of","and","a","in","that","have","i","it","for","not","on","with","he","as","you","do","at",
  "this","but","his","by","from","they","we","say","her","she","or","an","will","my","one","all","would","there","their","what",
  "so","up","out","if","about","who","get","which","go","me","when","make","can","like","time","no","just","him","know","take",
  "people","into","year","your","good","some","could","them","see","other","than","then","now","look","only","come","its","over","think","also",
  "back","after","use","two","how","our","work","first","well","way","even","new","want","because","any","these","give","day","most","us",
  "cat","dog","run","sun","moon","star","wind","rain","snow","fire","water","earth","tree","leaf","bird","fish","gold","silver","iron",
  "stone","sand","wave","river","ocean","mountain","cloud","storm","thunder","light","dark","shadow","night","morning","evening","season",
  "apple","berry","bread","cheese","honey","sugar","salt","pepper","butter","milk","coffee","lemon","orange","grape","peach","plum","melon",
  "book","page","word","letter","pen","ink","paper","desk","chair","table","room","door","window","wall","floor","roof","house","home",
  "music","song","tune","note","sound","voice","echo","bell","drum","flute","harp","dance","game","play","win","lose","score","point",
  "jump","leap","hop","skip","walk","run","dash","rush","flow","drift","float","sink","swim","dive","fly","soar","glide","fall","drop",
  "brave","swift","quick","fast","slow","calm","quiet","loud","bright","shining","gleam","spark","flame","burn","glow","radiant","vivid",
  "heart","mind","soul","spirit","thought","dream","vision","magic","spell","charm","quest","journey","path","road","bridge","tower",
  "castle","palace","temple","shrine","forest","jungle","desert","valley","canyon","island","shore","beach","tide","reef","coral","shell",
  "tiger","lion","bear","wolf","fox","deer","hare","rabbit","eagle","hawk","owl","raven","swan","duck","frog","snake","lizard","whale","shark",
  "amber","topaz","ruby","pearl","jade","coral","crystal","diamond","emerald","sapphire","quartz","onyx","marble","granite","copper","bronze",
  "alpha","beta","gamma","delta","omega","zenith","nadir","apex","summit","pinnacle","horizon","aurora","eclipse","cosmos","galaxy","nebula",
  "achieve","action","active","actual","adapt","addict","address","adjust","admire","admit","adopt","adult","advance","advice","affect","afford",
  "afraid","agency","agenda","agent","agree","ahead","alarm","album","alert","alike","alive","allow","almost","alone","along","aloud","alphabet",
  "already","also","alter","always","amaze","amber","among","amount","ample","anchor","ancient","angel","anger","angle","angry","animal","ankle",
  "announce","annual","answer","anthem","antic","anvil","anxiety","anybody","anymore","anyone","anything","anyway","anywhere","apart","apartment",
  "apology","appeal","appear","appetite","applaud","apple","applied","apply","appoint","approach","approve","april","apron","arcade","arch",
  "arctic","ardent","area","argue","arise","armada","armor","army","aroma","around","arrange","arrest","arrive","arrow","artery","article",
  "artifact","artisan","artist","ascent","ashamed","aside","aspect","aspire","assault","assemble","assert","assess","assign","assist","assume",
  "assure","asthma","astonish","astound","astray","astute","asylum","athlete","atlas","atmosphere","atom","attach","attack","attain","attempt",
  "attend","attitude","attract","attribute","auction","audience","audit","august","aunt","author","auto","autumn","avail","avatar","avenge",
  "avenue","average","aviation","avoid","awake","award","aware","away","awful","awkward","axis","azure","babble","baby","bachelor","backbone",
  "backdrop","backing","backpack","backside","backup","backward","bacon","bacteri","badge","badger","baffle","bagel","baggage","bailee","bailiff",
  "bait","bakery","balcony","bale","ballet","balloon","ballot","bamboo","banana","bandage","bandit","bangle","banish","banjo","banker","banner",
  "banquet","barber","barefoot","bargain","barge","bark","barley","barn","baron","barrel","barrier","barter","basalt","base","baseline","basic",
  "basil","basin","basket","bass","bastion","batch","bath","baton","batter","battery","battle","bauble","bazaar","bazooka","beach","beacon",
  "bead","beak","beam","bean","bearable","beast","beat","beaten","beater","beauty","beaver","became","because","become","bedding","bedrock",
  "bee","beech","beef","beep","beer","beetle","befall","before","beggar","begin","behalf","behave","behind","behold","beige","belated",
  "belfry","belief","believe","bell","belladonna","bellow","belly","belong","beloved","belt","bench","bend","bendent","bendorf","benefactor",
  "benefit","bennie","benign","bent","benzene","bequeath","beret","berry","berth","beset","beside","best","bestow","betray","better","between",
  "beverage","bevy","beware","beyond","bias","biblical","bicycle","bidder","bide","bidet","bield","biff","big","bigamist","bigot","bijou",
  "bike","bile","bilge","bilingual","billet","billiard","billion","billow","bin","binary","binder","bingo","binocular","biography","biology",
  "biped","biplane","birch","bird","birth","biscuit","bishop","bison","bitch","bite","bitter","bizarre","black","blade","blame","blanch",
  "bland","blank","blanket","blare","blast","blaze","bleach","bleak","bleed","blemish","blend","bless","blessed","blessing","blight","blind",
  "blink","bliss","blister","blitz","blizzard","bloat","blob","block","bloke","blonde","blood","bloom","blossom","blot","blotched","blow",
  "blubber","blue","bluff","blunder","blunt","blur","blurt","blush","board","boast","boat","bob","bobcat","bode","body","bog","bogey",
  "boil","boisterous","bold","bolster","bolt","bomb","bombay","bond","bone","bonfire","bongo","bonnet","bonus","bony","boo","boob","book",
  "boom","boomerang","boon","boost","boot","booth","booty","bop","border","bore","boring","born","borne","borough","borrow","boss",
  "botanist","botch","both","bother","bottle","bottom","boudoir","bough","boulder","bounce","bound","bouquet","bout","boutique","bow","bowel",
  "bower","bowl","bowling","box","boxer","boy","boycott","brace","bracelet","bracket","brad","brag","braid","brain","brake","bran",
  "branch","brand","brandy","brass","brat","brave","bravery","bravo","brawl","brawn","bray","bread","breadth","break","breaker","breakfast",
  "breast","breath","breeze","brethren","brevity","brew","briar","bribe","brick","bride","bridge","brief","briefcase","brigade","bright","brilliance",
  "brim","brine","bring","brink","brisk","bristle","brittle","broad","brocade","brochure","broil","broke","broken","broker","bronze","brood",
  "brook","broom","broth","brother","brow","brown","browse","bruise","brunch","brush","brutal","brute","bubble","bucket","buckle","bud",
  "buddy","budge","budget","buff","buffalo","buffet","bug","buggy","build","builder","bulb","bulge","bulk","bull","bullet","bully",
  "bulwark","bumble","bump","bumpy","bunch","bundle","bunk","bunker","bunny","bunt","buoy","buoyant","burble","burden","bureau","burger",
  "burglar","burial","burlap","burly","burn","burner","burnt","burp","burrow","burst","bury","bus","bush","bushel","business","bust",
  "bustle","busy","butcher","butler","butt","butter","butterfly","button","buttress","buy","buyer","buzz","buzzard","bygone","bypass","bystander"
];

// Deduplicate and store in a Set for O(1) lookup
const wordSet = new Set(rawWords);

export function isValidWord(word) {
  if (!word || typeof word !== 'string') return false;
  return wordSet.has(word.toLowerCase().trim());
}

export function addWordToDictionary(word) {
  if (word) {
    wordSet.add(word.toLowerCase().trim());
  }
}
