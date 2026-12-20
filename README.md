# OpsEvidence — Applied AI & Kubernetes Operations

**Safwan Kher Allah · Engineering-Portfolio · Dortmund**

> Portfolio Hub & interaktiver CV → **[https://safwan2025.github.io/full-stack-product-engineering-portfolio/ai/cv/](https://safwan2025.github.io/full-stack-product-engineering-portfolio/ai/cv/)**

Weitere Projektarbeit im Lebenslauf · [MASAR Tutor](https://tutor.masar-next.de) · [Testergebnisse](https://masar-tutor-api.vercel.app/public/evaluation)

Ich habe eine Lernplattform für Arabisch und Englisch entwickelt. Sie verlinkt Antworten mit dem passenden Abschnitt der Lektion. Lehrkräfte prüfen Quizfragen vor der Veröffentlichung. Die hybride Suche erreichte bei 300 Kursfragen einen Recall@5 von 98,3 %.

OpsEvidence ist ein eigenständiges technisches Referenzprojekt. Es verbindet einen zweisprachigen interaktiven Lebenslauf mit einer vollständigen, nachvollziehbaren Anwendung für KI-gestützte Kubernetes-Diagnose. Das Ziel: aus einem dokumentierten Fehlerbild einen belegten, überprüfbaren und sicheren Diagnoseplan ableiten — ohne unkontrollierte Änderungen am Zielsystem.

[Interaktiver Lebenslauf](https://interactive-cv-de.vercel.app/) · [OpsEvidence Live-Demo](https://interactive-cv-de.vercel.app/ops/) · [CI/CD-Ausführungen](https://github.com/Safwan2025/interactive-cv-de/actions)

## Demo

1. **Incident Triage:** ein dokumentiertes Fehlerbild auswählen, die öffentliche Datenklasse bestätigen und eine Live-Analyse starten. Das Sprachmodell erhält die abgerufenen offiziellen Dokumentationssegmente und eine Tool-Allowlist.
2. **Wissensbasis:** eigene kurze Fragen stellen und die tatsächlichen BM25-Ergebnisse mit Quellen, Abschnitten und Scores überprüfen. Freitext wird nicht an das Modell weitergeleitet.
3. **AI Governance:** interne oder vertrauliche Datenklassen auswählen, die Ablehnung vor dem Modellaufruf nachvollziehen und bei erfolgreicher Inferenz Tokenzahlen, Latenz, Generation-ID und kalkulierte Kosten überprüfen.
4. **Qualität & Release:** die sieben positiven und drei negativen Retrieval-Testfälle erneut ausführen, Ergebnisse prüfen und JSON exportieren.

## Architektur

```mermaid
flowchart LR
  UI["Web-Oberfläche DE/EN"] --> API["Node.js HTTP / Vercel-Funktionen"]
  API --> P{"Datenrichtlinie & Allowlist"}
  P -- blockiert --> R["Ablehnung mit Trace-ID"]
  P -- öffentlich --> B["BM25-Index"]
  D["Kubernetes-Dokumentation · fixierte Revision"] --> B
  B -- keine Evidenz --> A["Keine Antwort"]
  B -- Quellen --> G["AI Gateway · GPT-4o mini"]
  G --> V{"JSON-Schema, Quellen-IDs, Tool-Allowlist"}
  V -- ungültig --> F["Echter Retrieval-Fallback"]
  V -- gültig --> H["Menschliche Freigabe / nur Empfehlung"]
  H --> O["Trace, Modell, Tokens, Latenz und Kostenschätzung"]
```

Die statische Oberfläche ist bewusst ohne schwere UI-Frameworks implementiert. Die Anwendungslogik ist in Retrieval, Modelladapter, Richtlinien, HTTP-Schicht und Darstellung getrennt. Dieselbe HTTP-Logik läuft als serverlose Funktion und im Container.

### Datenbasis

Die Wissensbasis wurde aus **sechs echten veröffentlichten Kubernetes-Dokumenten** an der Revision `d98f6e666d53d38bdc17a7b6453db18933d8bda9` erstellt. Sie umfasst 235 Textsegmente. Die Quellenliste, Inhaltsprüfsummen, Rohquellen-URLs und Lizenzangaben sind im Korpus enthalten. Die Referenzfälle entsprechen öffentlich dokumentierten Fehlerbildern, nicht erfundenen Kundenereignissen.

- Debug Pods, Debug Services
- Liveness, Readiness und Startup Probes
- Ressourcenverwaltung, Deployments und Pod Lifecycle
- Lizenz: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Kubernetes Authors. Zugeschnittene Segmente; Markdown wurde vereinfacht. Siehe [Quellenmanifest](knowledge/sources.json) und [Lizenz](knowledge/LICENSE-CC-BY-4.0.txt).

Die Segmentierung ist über `python knowledge/ingest.py` reproduzierbar. Die Anwendung benötigt zur Laufzeit keinen Zugriff auf die Quell-Webseiten.

### Modellintegration und Sicherheit

Der Live-Pfad nutzt die OpenAI-kompatible Vercel AI Gateway API mit `openai/gpt-4o-mini`. Authentifizierung über projektgebundenes OIDC und den offiziellen Vercel-Adapter aus dem Request-Kontext; optional lokal über `AI_GATEWAY_API_KEY`. Es gibt keine Schlüssel im Repository oder im Browser. Das Modell verarbeitet maximal 520 Ausgabe-Tokens, liefert strukturierte JSON-Daten und darf ausschließlich bekannte Quellen-IDs und freigegebene, lesende Tool-IDs auswählen. Befehle werden aus einem lokalen Katalog nachgeschlagen, nicht frei vom Modell erzeugt oder ausgeführt.

Öffentliches Hosting akzeptiert für Modellaufrufe ausschließlich vordefinierte Dokumentationsfälle. Freitext ist nur für Retrieval vorgesehen. Der Modellpfad ist standardmäßig deaktiviert und muss explizit aktiviert werden. Die projektbezogene, nicht automatisch erneuerte Gateway-Budgetgrenze ist ein **Soft Cap**, nicht garantiert hart; die Anwendung enthält eine zusätzliche prozesslokale Anfragedrosselung. Tokenkosten sind Schätzungen anhand der veröffentlichten Modellpreise, keine Abrechnungsdaten. Ausfälle oder ungültige Antworten führen sichtbar zur echten Dokumentensuche zurück, niemals zu simulierten Modellantworten.

Die Oberfläche enthält keine produktiven Cluster-Zugänge. Freigabe ist eine lokale Sitzungshandlung zur manuellen Prüfung; die Anwendung führt keine Clusterbefehle aus. Quellen-ID-Validierung garantiert nicht automatisch semantische Korrektheit. Jede Empfehlung muss durch Fachpersonal bewertet werden.

## Lokal starten

Voraussetzungen: Node.js 22 oder neuer. Die einzige direkte Laufzeitabhängigkeit ist der offizielle Vercel-OIDC-Adapter; der Lockfile fixiert die Versionen.

```bash
npm ci --ignore-scripts
npm run build
npm test
npm run eval
npm start
```

- Lebenslauf: http://localhost:8000/
- OpsEvidence: http://localhost:8000/ops/
- API-Zustand: http://localhost:8000/api/health
- Ohne Modellschlüssel bleibt der Retrieval-Pfad voll funktionsfähig.

Für Live-Inferenz in einer privaten lokalen Testumgebung: einen berechtigten Gateway-Schlüssel als Umgebungsvariable `AI_GATEWAY_API_KEY` bereitstellen (nicht in Git speichern), `LIVE_LLM_ENABLED=1` setzen und den Server starten. Auf Vercel wird projektgebundenes OIDC verwendet. Vor öffentlicher Aktivierung muss ein projektbezogenes Gateway-Budget gesetzt sein.

## Schnittstellen

| Methode | Pfad | Zweck |
|---|---|---|
| GET | /api/health | Zustand, Modellkonfiguration, Korpusrevision |
| GET | /api/cases | Öffentliche Referenzfälle |
| POST | /api/analyze | Kontrollierte Live-Analyse oder reine Suche |
| GET | /api/evaluate | Reproduzierbare Retrieval-Gates |

```bash
curl -X POST http://localhost:8000/api/analyze \
  -H 'Content-Type: application/json' \
  -d '{"mode":"retrieve","language":"de","classification":"public","caseId":"crashloop"}'
```

## Container und Kubernetes

```bash
docker build -t ops-evidence:ci .
docker run --rm -p 8000:8000 ops-evidence:ci
kind create cluster --name ops-evidence-ci
kind load docker-image ops-evidence:ci --name ops-evidence-ci
kubectl apply -f deploy/kubernetes.yaml
kubectl -n ops-evidence rollout status deployment/ops-evidence
kubectl -n ops-evidence port-forward svc/ops-evidence 18080:80
```

Die Manifestdatei definiert zwei Replikate, Ressourcenanforderungen und -grenzen, nichtprivilegierten Benutzer, deaktivierten Service-Account-Token, schreibgeschütztes Root-Dateisystem sowie Readiness- und Liveness-Probes. Das Image wird im CI-Cluster lokal geladen; für einen dauerhaften Cluster ist eine eigene Registry und ein angemessenes Authentifizierungs-, Netzwerk- und Betriebsmodell erforderlich. **Die öffentliche Web-Demo wird serverlos bereitgestellt; der Kubernetes-Cluster ist der temporäre Integrations-Testcluster der CI.**

Die GitHub-Action baut das Container-Image, installiert es in einem realen kind-Cluster, testet Service und Evaluierung über HTTP und prüft zusätzlich einen Pod mit absichtlich fehlerhafter Readiness-Probe. Die Workflow-Artefakte enthalten tatsächlich erfasste Pod-Zustände, Events, HTTP-Ergebnisse und Fehlerdiagnosen. Ein grüner Workflow ist der Nachweis, nicht allein die Existenz einer YAML-Datei.

## Qualität und Grenzen

Die kleine kuratierte Evaluation prüft Top-1-Quellenzuordnung und Ablehnung von Fragen außerhalb der Wissensbasis. Sie ist kein repräsentativer LLM-Benchmark. Tests prüfen unter anderem zweisprachiges Retrieval, verbotene Datenklassen, manipulierte Quellen- und Tool-IDs, Gateway-Fehler, HTTP-Endpunkte und den expliziten Retrieval-Fallback. Der Modelladapter wird zusätzlich mit kontrollierten Testantworten geprüft. Tatsächliche Live-Inferenz muss separat über die Demo verifiziert werden.

## Projektstruktur

```
api/                  Serverlose HTTP-Endpunkte
lib/                  Richtlinien, Retrieval, Modelladapter und HTTP
knowledge/            Versionierte öffentliche Wissensbasis
public/               Lebenslauf und OpsEvidence-Demo
deploy/               Kubernetes-Manifeste und Readiness-Fehlerfall
scripts/              Reproduzierbarer Build und Evaluation
tests/                Automatisierte Fach- und HTTP-Tests
.github/workflows/    Build-, Test- und Kubernetes-Integrationspipeline
```

## Technischer Kontext

Das Projekt orientiert sich an öffentlich beschriebenen Anforderungen aus Applied AI, Cloud Operations und LLMOps: RAG, agentische Tool-Orchestrierung mit kontrollierter Freigabe, Gateway-Governance, Kostenkontrolle, Evaluierung, Container, Kubernetes und CI/CD. Es handelt sich nicht um ein Produkt oder Kundenprojekt eines bestimmten Arbeitgebers.

Weiterführende technische Quellen: [Kubernetes](https://kubernetes.io/docs/), [Vercel AI Gateway](https://vercel.com/docs/ai-gateway), [kind](https://kind.sigs.k8s.io/), [GitHub Actions](https://docs.github.com/actions).

## Eigenbetrieb: reales lokales Sprachmodell

Neben dem öffentlichen Gateway-Pfad unterstützt das Projekt eine vollständig lokale CPU-Inferenz über llama.cpp. Das Modell **Qwen2.5-1.5B-Instruct GGUF (Q4_K_M)** ist frei verfügbar (Apache-2.0). Das Modellabbild wird von einer fixierten Hugging-Face-Revision geladen und per SHA-256 geprüft. Die Binärdistribution von llama.cpp ist auf Release b13418 und SHA-256 fixiert. Keine Schlüssel und keine API-Kosten, jedoch Ressourcenbedarf für CPU, Speicher und Modellgewichte. Die Gewichte sind nicht Teil dieses Git-Repositories.

```bash
docker build -f Dockerfile.model -t ops-model:ci .
kind load docker-image ops-model:ci --name ops-evidence-ci
kubectl apply -f deploy/local-model.yaml
kubectl -n ops-evidence rollout status deployment/llama-server --timeout=240s
kubectl -n ops-evidence set env deployment/ops-evidence \
  LIVE_LLM_ENABLED=1 LLM_BACKEND=local \
  LOCAL_LLM_URL=http://llama-server.ops-evidence.svc.cluster.local:8080
kubectl -n ops-evidence rollout status deployment/ops-evidence
```

Der lokale Backend-Pfad nutzt die OpenAI-kompatible llama.cpp-Schnittstelle mit JSON-Schema-basierter strukturierter Ausgabe und prüft die erlaubten Tool- und Quellen-IDs erneut. Der zweite Workflow baut das echte Modell-Image, installiert es neben dem Anwendungsdienst in einem temporären Kubernetes-Cluster und prüft die Inferenz über den Anwendungsservice. Der Modell-Service bleibt intern; es wird kein öffentlicher Modellport angelegt. Eine solche Referenzumgebung ersetzt keinen dauerhaft betriebenen, abgesicherten und überwachten Produktionscluster.

- [Qwen2.5-1.5B-Instruct-GGUF, fixierte Revision](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/tree/91cad51170dc346986eccefdc2dd33a9da36ead9)
- [llama.cpp b13418](https://github.com/ggml-org/llama.cpp/releases/tag/b13418)
- [Aufgezeichnete reale Inferenz](public/ops/local-inference.json): tatsächliche lokale Modellantwort mit Zeitstempel, Modellrevision, SHA-256, Tokenzahlen und Trace-ID; ausdrücklich keine neue Live-Anfrage. Die Demo zeigt diese Aufzeichnung separat und kennzeichnet sie eindeutig. Das kleine Modell kann sprachlich und inhaltlich schwächer als ein größeres Cloudmodell sein.
