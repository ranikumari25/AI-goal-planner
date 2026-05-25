const API_KEY = " AIzaSyAGVKf1fYVBoxTHMkH8vp2a64JTb8-0t-4";

let goals = JSON.parse(localStorage.getItem("goals")) || [];

displayGoals();

function saveToLocalStorage() {
  localStorage.setItem("goals", JSON.stringify(goals));
}

async function addGoal() {

  const input =  document.getElementById("goalInput");
   const loadingText = document.getElementById("loadingText");

  const userGoal = input.value.trim();

  if (!userGoal) return;
     loadingText.innerText = "⏳ Loading your goal...";


  try {

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key= AIzaSyAGVKf1fYVBoxTHMkH8vp2a64JTb8-0t-4`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `

Analyze this goal:
"${userGoal}"

Return ONLY valid JSON.

{
  "goal":"",
  "priority":"",
  "category":"",
  "bestTime":""
}

Rules:
- goal = keep the original user goal exactly same
- priority = High, Medium, or Low
- category = suitable category
- bestTime = best time for this task
- No markdown
- No explanation

`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    console.log(data);

    if (!data.candidates || !data.candidates[0]) {
            loadingText.innerText = "";

      alert("API Error");
  
      return;
    }

    const result =
      data.candidates[0].content.parts[0].text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    const aiData = JSON.parse(result);

    goals.push({
      text: aiData.goal,
      priority: aiData.priority,
      category: aiData.category,
      bestTime: aiData.bestTime,
      suggestion: ""
    });

    saveToLocalStorage();

    displayGoals();

    input.value = "";
      loadingText.innerText = "";

      
  } catch (error) {

    console.log(error);
      loadingText.innerText = "";

    alert("Something went wrong");
    
  }
}

async function fixGrammar(index) {

  const goal = goals[index].text;

  try {

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key= AIzaSyAGVKf1fYVBoxTHMkH8vp2a64JTb8-0t-4`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Correct only the grammar mistakes and return only the corrected sentence without explanation, markdown, stars, bullet points, or extra text: ${goal}`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    console.log(data);

    if (!data.candidates || !data.candidates[0]) {
      alert("API Error");
      return;
    }
const corrected =
  data.candidates[0].content.parts[0].text
    .replace(/\*/g, "")
    .replace(/\n/g, "")
    .trim();

goals[index].text = corrected;

    saveToLocalStorage();

    displayGoals();

  } catch (error) {

    console.log(error);

    alert("Something went wrong");
  }
}

async function getSuggestion(index) {

  const goal = goals[index].text;

  try {

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key= AIzaSyAGVKf1fYVBoxTHMkH8vp2a64JTb8-0t-4`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                 text: `The user's goal is: "${goal}"

Give 5 short line suggestions specifically related to this goal only.

Rules:
- Suggestions must be directly related to the goal
- Simple plain text only
- No markdown
- No stars
- No explanation`
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log(data);

    if (!data.candidates || !data.candidates[0]) {
      alert("API Error");
      return;
    }

    const suggestion =
  data.candidates?.[0]?.content?.parts?.[0]?.text
    ?.replace(/\*/g, "")
    .trim();

if (!suggestion) {
  alert("No suggestions found");
  return;
}

  goals[index].suggestion = suggestion;

    saveToLocalStorage();

    displayGoals();

  } catch (error) {

    console.log(error);

    alert("Something went wrong");
  }
} 


function deleteGoal(index) {

  goals.splice(index, 1);

  saveToLocalStorage();

  displayGoals();
}

function displayGoals() {

  const goalList = document.getElementById("goalList");

  goalList.innerHTML = "";

  goals.forEach((goal, index) => {

    if (!goal || !goal.text) return;

    goalList.innerHTML += `

      <div class="goal-card">

        <h3>${goal.text}</h3>

        <div class="info">

          <p><strong>🔥 Priority:</strong> ${goal.priority}</p>

          <p><strong>📂 Category:</strong> ${goal.category}</p>

          <p><strong>⏰ Best Time:</strong> ${goal.bestTime}</p>

        </div>

        <div class="suggestion-box">

          ${goal.suggestion || ""}

        </div>

        <div class="btn-group">

          <button class="fix" onclick="fixGrammar(${index})">
            ✏️ Fix Grammar
          </button>

          <button class="suggest" onclick="getSuggestion(${index})">
           💡  Suggestion
          </button>

          <button class="delete" onclick="deleteGoal(${index})">
           🗑️ Delete
          </button>

        </div>

      </div>

    `;
  });
}