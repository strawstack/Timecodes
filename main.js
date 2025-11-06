(() => {

    function main() {

        const csvInput = document.querySelector(".csv-input");
        const pasteIn = document.querySelector(".paste-in");
        const editLines = document.querySelector(".edit-lines");
        const copyOut = document.querySelector(".copy-out");

        let _parsed = [];

        // File is uploaded
        function onChange() {
            const file = csvInput.files[0];
            const reader = new FileReader();
            reader.addEventListener("load", () => {
                pasteIn.value = reader.result;
                parseFile();
            });
            reader.readAsText(file);
        }

        // Parse file when textarea updates
        // Return array of lines [{timecode, title}, ...]
        function parseFile() {

            function parseTime(timeString) {
                return timeString
                    .trim()
                    .split(":")
                    .slice(0, -1) // remove time unit above days
                    .map(n => parseInt(n, 10));
            }

            const { value } = pasteIn;
            const lines = value.trim()
                .split("\n")
                .slice(1) // remove headers
                .map(line => line.trim().split("\t"));
            const parsed = lines.map(line => {
                return {
                    title: line[0],
                    timecode: parseTime(line[2])
                }
            });

            // Fill edit-lines with lines parsed
            editLines.innerHTML = ""; // clear
            for (let line of parsed) {
                editLines.appendChild(
                    createLineElem(line)
                );
            }
            _parsed = parsed;
            copyToOut();
        }

        function toSec(timecode) {
            let sec = 0;
            let mult = 1;
            for (let i = timecode.length - 1; i >= 0; i--) {
                sec += mult * timecode[i];
                mult *= 60;
            }
            return sec;
        }

        function toTimecode(sec) {
            const hh = Math.floor(sec / (60 * 60));
            sec -= hh * (60 * 60);
            const mm = Math.floor(sec / 60);
            sec -= mm * 60;
            const ss = sec;
            return [hh, mm, ss];
        }
        
        // Called after parseFile
        function copyToOut() {
            copyOut.innerHTML = "";
            const checked = Array.from(document.querySelectorAll("input[type='checkbox']")).map(e => e.checked == true);
            let prevAdSec = 0;
            const outLines = [];
            for (let i = 0; i < _parsed.length; i++) {
                const isChecked = checked[i];
                const {title, timecode} = _parsed[i];
                if (isChecked) {
                    prevAdSec += toSec(_parsed[i + 1].timecode) - toSec(timecode);
                } else {
                    const adjustedTime = toTimecode(toSec(timecode) - prevAdSec);
                    outLines.push(`${formatTime(adjustedTime)} - ${title}`);
                }
            }
            copyOut.innerHTML = outLines.join("\n");
        }

        function checkboxChange() {
            const lines = document.querySelectorAll(".line");
            
            // apply/remove disabled classes
            for (let line of lines) {
                const cb = line.querySelector("input").checked;
                if (cb) {
                    Array.from(line.querySelectorAll("div")).map(e => e.classList.add("strike"));
                } else {
                    Array.from(line.querySelectorAll("div")).map(e => e.classList.remove("strike"));
                }
            }
            
            // Recalculate output
            copyToOut();
        }

        function formatTime(timecode) {
            return timecode.map(n => n.toString().padStart(2, "0")).join(":");
        }

        function createLineElem({timecode, title}) {
            const div_line = document.createElement("div");
            div_line.className = "line";
            const input_check = document.createElement("input");
            input_check.name = "state";
            input_check.type = "checkbox";
            input_check.onclick = () => {
                checkboxChange();
            }
            const div_timecode = document.createElement("div");
            div_timecode.className = "timecode";
            div_timecode.innerHTML = formatTime(timecode);
            const div_title = document.createElement("div");
            div_title.className = "title";
            div_title.innerHTML = title;
            div_line.appendChild(input_check);
            div_line.appendChild(div_timecode);
            div_line.appendChild(div_title);
            return div_line;
        }

        // Events
        csvInput.addEventListener("change", (e) => onChange());
        pasteIn.addEventListener("keyup", (e) => parseFile());

    }

    main();

})();