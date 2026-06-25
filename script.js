const menuToggle = document.getElementById("menuToggle");
const menu = document.getElementById("menu");
const contactForm = document.getElementById("contactForm");
const formMsg = document.getElementById("formMsg");

if (menuToggle && menu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealElements = document.querySelectorAll(".reveal");

const revealOnScroll = () => {
  const triggerBottom = window.innerHeight * 0.9;
  revealElements.forEach((el) => {
    const top = el.getBoundingClientRect().top;
    if (top < triggerBottom) {
      el.classList.add("active");
    }
  });
};

window.addEventListener("scroll", revealOnScroll);
window.addEventListener("load", revealOnScroll);

function animateCounter(id, target, duration = 1600) {
  const el = document.getElementById(id);
  if (!el) return;

  let start = 0;
  const increment = Math.ceil(target / (duration / 16));
  const timer = setInterval(() => {
    start += increment;
    if (start >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = start;
    }
  }, 16);
}

window.addEventListener("load", () => {
  animateCounter("counterClientes", 200);
  animateCounter("counterProjetos", 450);
});

if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = document.getElementById("nome")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const mensagem = document.getElementById("mensagem")?.value.trim();

    if (!nome || !email || !mensagem) {
      formMsg.textContent = "Preencha todos os campos para continuar.";
      formMsg.style.color = "#ffb4b4";
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValido) {
      formMsg.textContent = "Digite um e-mail válido.";
      formMsg.style.color = "#ffb4b4";
      return;
    }

    try {
      formMsg.textContent = "Enviando mensagem...";
      formMsg.style.color = "#a9b6d3";

      const configuredApiBase = window.NEURALDATA_API_URL?.trim();
      const isLocalContext =
        window.location.protocol === "file:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

      const fallbackUrls = [
        configuredApiBase ? `${configuredApiBase.replace(/\/$/, "")}/api/lead` : null,
        ...(isLocalContext
          ? ["http://localhost:3001/api/lead", "http://127.0.0.1:3001/api/lead"]
          : [])
      ].filter(Boolean);
      let response = null;
      let data = null;
      let lastError = null;

      for (const url of fallbackUrls) {
        try {
          response = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ nome, email, mensagem })
          });

          data = await response.json();
          if (response.ok) {
            break;
          }

          if (response.status >= 400 && response.status < 500) {
            formMsg.textContent = data?.error || "Dados inválidos. Revise os campos.";
            formMsg.style.color = "#ffb4b4";
            return;
          }
        } catch (error) {
          lastError = error;
        }
      }

      if (!response || !response.ok) {
        if (!navigator.onLine) {
          formMsg.textContent = "Sem conexão com a internet.";
        } else if (lastError) {
          formMsg.textContent = isLocalContext
            ? "Não foi possível conectar ao servidor local (porta 3001). Inicie o backend."
            : "Não foi possível conectar ao servidor de envio. Tente novamente em instantes.";
        } else {
          formMsg.textContent = data?.error || "Não foi possível enviar agora.";
        }
        formMsg.style.color = "#ffb4b4";
        return;
      }
      formMsg.textContent = "Mensagem enviada com sucesso! Nossa equipe entrará em contato.";
      formMsg.style.color = "#46d29b";
      contactForm.reset();
    } catch (error) {
      formMsg.textContent = "Erro de conexão com o servidor. Tente novamente.";
      formMsg.style.color = "#ffb4b4";
    }
  });
}
