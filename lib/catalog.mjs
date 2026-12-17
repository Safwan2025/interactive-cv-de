// Public documentation scenarios, not invented customer incidents.
export const cases = [
 {id:'crashloop',name:{de:'Pod startet ständig neu',en:'Pod keeps restarting'},status:'CrashLoopBackOff',question:{de:'Wie untersuche ich einen Pod mit CrashLoopBackOff und wiederholten Container-Restarts?',en:'How do I investigate a pod in CrashLoopBackOff with repeated container restarts?'},expected:['pods','lifecycle'],terms:'CrashLoopBackOff restart container logs previous describe'},
 {id:'pending',name:{de:'Pod bleibt Pending',en:'Pod remains Pending'},status:'Pending',question:{de:'Wie prüfe ich einen Pod im Status Pending, der nicht auf einem Node geplant werden kann?',en:'How do I diagnose a Pending pod that cannot be scheduled on a node?'},expected:['pods','resources'],terms:'pending pod unschedulable scheduling node insufficient resources'},
 {id:'image',name:{de:'Container-Image nicht verfügbar',en:'Container image unavailable'},status:'ImagePullBackOff',question:{de:'Wie analysiere ich ImagePullBackOff bei einem Container-Image?',en:'How do I troubleshoot ImagePullBackOff for a container image?'},expected:['pods','lifecycle'],terms:'ImagePullBackOff image pull image name registry'},
 {id:'readiness',name:{de:'Readiness-Prüfung schlägt fehl',en:'Readiness probe failing'},status:'NotReady',question:{de:'Was bedeutet ein fehlgeschlagener Readiness-Probe und wie prüfe ich den Dienst?',en:'What does a failing readiness probe mean and how do I inspect service readiness?'},expected:['probes'],terms:'readiness probe failed service endpoint startup'},
 {id:'service',name:{de:'Service nicht erreichbar',en:'Service unreachable'},status:'Unreachable',question:{de:'Wie prüfe ich einen nicht erreichbaren Kubernetes Service, DNS und EndpointSlices?',en:'How can I investigate an unreachable Kubernetes Service, DNS and EndpointSlices?'},expected:['services'],terms:'service DNS endpoints EndpointSlice selector network port connection'},
 {id:'memory',name:{de:'Speicherlimit überschritten',en:'Memory limit exceeded'},status:'OOMKilled',question:{de:'Wie erkenne ich ein OOMKilled und prüfe Speicherlimits und Ressourcen?',en:'How can I inspect OOMKilled containers and memory limits?'},expected:['resources','lifecycle'],terms:'OOMKilled memory limit resources container termination'},
 {id:'rollout',name:{de:'Deployment-Rollout stockt',en:'Deployment rollout stalls'},status:'ProgressDeadlineExceeded',question:{de:'Wie untersuche ich ein Deployment mit ProgressDeadlineExceeded und fehlgeschlagenem Rollout?',en:'How do I investigate a Deployment with ProgressDeadlineExceeded and a failed rollout?'},expected:['deployments'],terms:'deployment rollout progress deadline exceeded ProgressDeadlineExceeded replicas'}
];
export const toolCatalog = {
 describe:{command:'kubectl describe pod <pod> -n <namespace>',de:'Pod-Status und Events prüfen',en:'Inspect pod status and events'},
 logs:{command:'kubectl logs <pod> -n <namespace> --previous',de:'Vorherige Container-Logs lesen',en:'Read previous container logs'},
 events:{command:'kubectl get events -n <namespace> --sort-by=.lastTimestamp',de:'Namespace-Ereignisse prüfen',en:'Inspect namespace events'},
 services:{command:'kubectl get svc,endpointslices -n <namespace>',de:'Service und EndpointSlices prüfen',en:'Inspect services and EndpointSlices'},
 deployment:{command:'kubectl rollout status deployment/<name> -n <namespace> --timeout=30s',de:'Rollout-Status prüfen',en:'Inspect rollout status'},
 nodes:{command:'kubectl describe node <node>',de:'Kapazität und Node-Ereignisse prüfen',en:'Inspect node capacity and events'},
 resources:{command:'kubectl top pod <pod> -n <namespace>',de:'Ressourcenverbrauch prüfen (Metrics Server nötig)',en:'Inspect resource utilization (Metrics Server required)'}
};
export const allowedTools = {
 crashloop:['describe','logs','events'], pending:['describe','events','nodes'], image:['describe','events'],
 readiness:['describe','logs','services'], service:['services','describe','events'], memory:['describe','resources','events'],
 rollout:['deployment','describe','events']
};
