let roundIndex = 0;
let puzzle;
let sides = ["a","b"];
let scoreTotal = 0;
let results = [];
let roundCount = 0;
let options = {
        year: "numeric",
        month: "numeric",
        day: "numeric"
    }
let date = new Date().toLocaleDateString("en-CA", options);
let shareContent;

async function loadData() {
    const response = await fetch('./gameData.json');
    return await response.json()
}

function findPuzzle(data,date) {
    return data.find(({ puzzleDate }) => puzzleDate === date);
}

function fillCard(side, entry) {
    const title = document.getElementById(side + "-title");
    title.textContent = entry.title;
    const year = document.getElementById(side + "-year");
    year.textContent = entry.year;
    const date = document.getElementById(side + "-date");
    date.textContent = entry.date;
    const review = document.getElementById(side + "-review");
    review.textContent = entry.review;
    const rewatch = document.getElementById(side + "-rewatch");
    rewatch.hidden = !(entry.rewatch);
    const rating = document.getElementById(side + "-rating");
    rating.textContent = entry.rating;
    const poster = document.getElementById(side + "-poster");
    poster.src = "https://image.tmdb.org/t/p/w500" + entry.posterPath
}

function getWinner(roundIndex) {
    if(((puzzle.rounds)[roundIndex])["a"].rating > ((puzzle.rounds)[roundIndex])["b"].rating ) {
        return "a";
    } else {
        return "b";
    }
}

function handleClick(side) {
    for(const x of sides){
        const button = document.getElementById(x + "-button");
        button.disabled = true;
    }
    const message = document.getElementById("message");
    const arating = document.getElementById("a-rating");
    const brating = document.getElementById("b-rating");
    const nextButton = document.getElementById("next-button");
    arating.textContent += "★";
    brating.textContent += "★";
    if(side === getWinner(roundIndex)) {
        message.textContent = "Correct!";
        message.hidden = false;
        arating.hidden = false;
        brating.hidden = false;
        nextButton.hidden = false;
        scoreTotal += 1;
        results.push(true);
    } else {
        message.textContent = "Wrong!";
        message.hidden = false;
        arating.hidden = false;
        brating.hidden = false;
        nextButton.hidden = false;
        results.push(false);
    }
}

function showRound(roundIndex) {
    for(const x of sides){
        fillCard(x, ((puzzle.rounds)[roundIndex])[x]);
        const rating = document.getElementById(x + "-rating");
        rating.hidden = true;
        const button = document.getElementById(x + "-button");
        button.hidden = false;
        button.disabled = false;
    }
    const message = document.getElementById("message");
    const round = document.getElementById("round");
    round.textContent = "Round " + (roundIndex + 1) + " of " + roundCount;
    message.hidden = true;
    const nextButton = document.getElementById("next-button")
    nextButton.hidden = true;
}

function nextRound() {
    roundIndex += 1;
    if(roundIndex < roundCount) {
        showRound(roundIndex);
    } else {
        const round = document.getElementById("round");
        round.hidden = true;
        const score = document.getElementById("score");
        const scoreTotal = results.filter(Boolean).length;
        score.textContent = "Your total score is " + scoreTotal + " out of " + roundCount + "!";
        score.hidden = false;
        const acard = document.getElementById("a-card");
        const bcard = document.getElementById("b-card");
        acard.hidden = true;
        bcard.hidden = true;
        const nextButton = document.getElementById("next-button")
        nextButton.hidden = true;
        const message = document.getElementById("message");
        message.hidden = true;
        const shareScore = document.getElementById("share-score");
        shareContent = "Emmadle " + date + " - " + scoreTotal + "/" + roundCount + " \n"
        for(const result of results) {
            if(result === true) {
                shareContent += "✅"
            } else {
                shareContent += "❌"
            }
        }
        shareContent += "\nhttps://emmanems.com/emmadle/"
        shareScore.textContent = shareContent
        shareScore.hidden = false;
        const copyButton = document.getElementById("copy-button");
        copyButton.hidden = false;
    }
}

async function copyScore() {
    const copyButton = document.getElementById("copy-button");
    try {
        await navigator.clipboard.writeText(shareContent);
        copyButton.textContent = "Copied!";
        console.log("copy successful")
        setTimeout(() => { copyButton.textContent = "Copy Score!"; }, 2000);
    } catch (err) {
        console.log("copy failed: ", err)
        copyButton.textContent = "Copy Failed :("
    }
}

async function main() {
    const gameData = await loadData();
    const gameHeading = document.getElementById("game-heading");
    gameHeading.textContent = "Emmadle - " + date;
    console.log(gameData);
    puzzle = findPuzzle(gameData,date);
    if(puzzle === undefined){
        console.log("No Puzzle For This Day");
        return;
    }
    roundCount = puzzle.rounds.length;
    const abutton = document.getElementById("a-button");
    abutton.addEventListener("click", () => handleClick ("a"));
    const bbutton = document.getElementById("b-button");
    bbutton.addEventListener("click", () => handleClick ("b"));
    const nextButton = document.getElementById("next-button");
    nextButton.addEventListener("click", () => nextRound());
    const copyButton = document.getElementById("copy-button");
    copyButton.addEventListener("click", () => copyScore());
    showRound(0);
    
}


main();