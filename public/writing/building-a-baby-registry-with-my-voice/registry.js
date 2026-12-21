const cards = [...document.querySelectorAll('.product')];
const progress = document.querySelector('#progress');
const result = document.querySelector('#result');
const again = document.querySelector('#again');
const keep = document.querySelector('#keep');
const skip = document.querySelector('#skip');
let index = 0;
let kept = 0;

function decide(save) {
  if (save) kept++;
  cards[index++].hidden = true;
  if (index < cards.length) {
    cards[index].hidden = false;
    progress.textContent = (index + 1) + ' of ' + cards.length;
    return;
  }
  result.textContent = 'You kept ' + kept + ' of ' + cards.length + '.';
  keep.hidden = skip.hidden = progress.hidden = true;
  again.hidden = result.hidden = false;
  again.focus({preventScroll:true});
}

keep.onclick = () => decide(true);
skip.onclick = () => decide(false);
again.onclick = () => {
  index = kept = 0;
  progress.textContent = '1 of ' + cards.length;
  keep.hidden = skip.hidden = progress.hidden = cards[0].hidden = false;
  again.hidden = result.hidden = true;
  skip.focus({preventScroll:true});
};
