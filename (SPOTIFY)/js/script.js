console.log("Lets Write Javascrip")

let currentsongs = new Audio();
let songs;
let currentfolder;

function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(remainingSeconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
}

async function getSongs(folder) {
  currentfolder = folder;
  let a = await fetch(`/${folder}/`)
  let response = await a.text();
  let div = document.createElement("div")
  div.innerHTML = response;
  let as = div.getElementsByTagName("a")
  songs = []
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {

      songs.push(element.href.split(`/${folder}/`)[1])
    }
  }


  // show all the song in the playlist
  let songUl = document.querySelector(".songlist").getElementsByTagName("ul")[0]
  songUl.innerHTML = "";
  for (const song of songs) {
    songUl.innerHTML = songUl.innerHTML + `
          <li>
                <img class="invert" src="img/music.svg" alt="">
                <div class="info">
                 <div>${decodeURI(song)}</div>
                 <div>Vansh Patel</div>
                </div>
                <div class="playnow">
                  <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
                </div>
</li>`;
  }

  //attach a eventlistener to each song
  Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e => {
    e.addEventListener("click", element => {

      playmusic(e.querySelector(".info").firstElementChild.innerHTML)
    })
  });
  return songs;
}


const playmusic = (track, pause = false) => {
  currentsongs.src = `/${currentfolder}/` + track

  if (!pause) {
    currentsongs.play()
    play.src = "img/pause.svg"
  }

  document.querySelector(".songinfo").innerHTML = decodeURI(track)
  document.querySelector(".songtime").innerHTML = "00:00 / 00:00"

}

async function displayalbums() {
  let a = await fetch(`/songs/`)
  let response = await a.text();
  let div = document.createElement("div")
  div.innerHTML = response;
  let anchors = div.getElementsByTagName("a")
  let cardcontainer = document.querySelector(".cardcontainer")
  let folders = []
  let array = Array.from(anchors)

  for (let index = 0; index < array.length; index++) {
    const e = array[index];



    if (e.href.includes("/songs/") && !e.href.includes(".htaccess")) {
      let folder = e.href.split("/songs/").slice(-1)[0]
    
  

      // get the meta data of the folder
      let a = await fetch(`/songs/${folder}/info.json`)
      let response = await a.json();
      cardcontainer.innerHTML = cardcontainer.innerHTML + `<div data-folder="${folder}" class="card">
            <div class="play">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5" stroke-linejoin="round" />
              </svg>
            </div>

            <img src="/songs/${folder}/cover.jpg" alt="">
            <h2>${response.title}</h2>
            <p>${response.description}</p>
          </div>`
    }
  }

  //load the playlist whenever card is clicked
  Array.from(document.getElementsByClassName("card")).forEach(e => {
    e.addEventListener("click", async item => {
      songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)
      // playmusic(songs[0])
      playmusic(songs[0])

    })
  })



}

async function main() {


  //get the list of all songs
  await getSongs(`songs/Love`)

  playmusic(songs[0], true)

  //display all album on the page
  displayalbums()

  //attach a event listener to play, next and previous
  play.addEventListener("click", () => {
    if (currentsongs.paused) {
      currentsongs.play()
      play.src = "img/pause.svg"
    } else {
      currentsongs.pause()
      play.src = "img/play.svg"
    }
  })

  //listen for  time update event
  currentsongs.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentsongs.currentTime)} / ${secondsToMinutesSeconds(currentsongs.duration)}`
    document.querySelector(".circle").style.left = (currentsongs.currentTime / currentsongs.duration) * 100 + "%"
  })


  //Add an event listener to seekbar
  document.querySelector(".seekbar").addEventListener("click", e => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
    document.querySelector(".circle").style.left = percent + "%";
    currentsongs.currentTime = ((currentsongs.duration) * percent) / 100
  })

  //Add an event listener for hamburger
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  })

  //Add an event listener for close hamburger
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  })

  //add an event listener to previous and next
  previous.addEventListener("click", () => {

    let index = songs.indexOf(currentsongs.src.split("/").slice(-1)[0])
    if ((index - 1) >= 0) {
      playmusic(songs[index - 1])
    }
  })

  next.addEventListener("click", () => {

    let index = songs.indexOf(currentsongs.src.split("/").slice(-1)[0])
    if ((index + 1) < songs.length) {
      playmusic(songs[index + 1])
    }
  })

  //Add an event listener to volume
  document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
    currentsongs.volume = parseInt(e.target.value) / 100
  })

  //add event listener to mute the track
  document.querySelector(".volume>img").addEventListener("click", e => {
    if (e.target.src.includes("volume.svg")) {
      e.target.src = e.target.src.replace("volume.svg", "mute.svg")
      document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
    } else {
      e.target.src = e.target.src.replace("mute.svg", "volume.svg");
      document.querySelector(".range").getElementsByTagName("input")[0].value = 10;

    }
  })


}

main()