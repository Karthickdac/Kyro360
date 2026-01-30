import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Peer, { MediaConnection } from "peerjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { AppShell } from "@/components/AppShell";
import { apiRequest } from "@/lib/queryClient";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Monitor,
  MonitorOff,
  Maximize,
  Minimize,
  Loader2,
  AlertCircle,
  MousePointer2,
  Hand,
  Circle,
} from "lucide-react";

interface TicketDetails {
  id: number;
  ticketNumber: string;
  roomId: string | null;
  status: string;
  providerName: string;
  providerPhone: string;
  shopName: string;
  tariffName: string;
  tariffCategory: string;
  description: string;
}

export default function SupportCall() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [peer, setPeer] = useState<Peer | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [callStatus, setCallStatus] = useState<"initializing" | "waiting" | "calling" | "connected" | "ended">("initializing");
  const [peerReady, setPeerReady] = useState(false);
  
  // Remote control states
  const [remoteControlRequested, setRemoteControlRequested] = useState(false);
  const [remoteControlGranted, setRemoteControlGranted] = useState(false);
  const [isControlling, setIsControlling] = useState(false);
  const [remoteMousePos, setRemoteMousePos] = useState<{ x: number; y: number } | null>(null);
  
  // Recording states (admin only records)
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState<Date | null>(null);
  const [isUploadingRecording, setIsUploadingRecording] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const currentCallRef = useRef<MediaConnection | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const remoteVideoContainerRef = useRef<HTMLDivElement>(null);
  
  // Recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const { data: ticket, isLoading, refetch } = useQuery<TicketDetails>({
    queryKey: ["/api/support/tickets", ticketId, "call"],
    queryFn: async () => {
      const endpoint = isAdmin
        ? `/api/admin/support/tickets/${ticketId}`
        : `/api/support/tickets/${ticketId}`;
      const response = await fetch(endpoint, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch ticket");
      return response.json();
    },
    enabled: !!ticketId,
    refetchInterval: callStatus === "waiting" ? 5000 : false,
  });

  // Handle incoming data channel messages
  const handleDataChannelMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      console.log("[RemoteControl] Received:", data.type);
      
      switch (data.type) {
        case "control_request":
          // Partner receives control request from admin
          if (!isAdmin) {
            setRemoteControlRequested(true);
            toast({
              title: "Remote Control Requested",
              description: "Admin is requesting control of your screen.",
            });
          }
          break;
          
        case "control_granted":
          // Admin receives control granted
          if (isAdmin) {
            setRemoteControlGranted(true);
            setIsControlling(true);
            setRemoteControlRequested(false); // Reset request state
            toast({
              title: "Control Granted",
              description: "You now have control of the remote screen.",
            });
          }
          break;
          
        case "control_denied":
          // Admin receives control denied
          if (isAdmin) {
            setRemoteControlRequested(false);
            toast({
              title: "Control Denied",
              description: "The partner denied your control request.",
              variant: "destructive",
            });
          }
          break;
          
        case "control_revoked":
          // Handle on both sides
          if (isAdmin) {
            // Admin loses control
            setRemoteControlGranted(false);
            setIsControlling(false);
            setRemoteControlRequested(false); // Allow future requests
            toast({
              title: "Control Revoked",
              description: "Remote control has been revoked.",
            });
          } else {
            // Partner receives stop control from admin
            setRemoteControlGranted(false);
            setRemoteControlRequested(false);
            setRemoteMousePos(null);
            toast({
              title: "Control Stopped",
              description: "Admin has stopped controlling your screen.",
            });
          }
          break;
          
        case "mouse_move":
          // Partner receives mouse position from admin (show cursor overlay)
          if (!isAdmin && remoteControlGranted) {
            setRemoteMousePos({ x: data.x, y: data.y });
          }
          break;
          
        case "mouse_click":
          // Partner receives click from admin - simulate click
          if (!isAdmin && remoteControlGranted) {
            simulateClick(data.x, data.y, data.button);
          }
          break;
          
        case "key_event":
          // Partner receives keyboard event from admin
          if (!isAdmin && remoteControlGranted) {
            simulateKeyEvent(data.eventType, data.key, data.code, data.modifiers);
          }
          break;
          
        case "scroll":
          // Partner receives scroll event from admin
          if (!isAdmin && remoteControlGranted) {
            simulateScroll(data.deltaX, data.deltaY);
          }
          break;
      }
    } catch (err) {
      console.error("[RemoteControl] Failed to parse message:", err);
    }
  }, [isAdmin, remoteControlGranted, toast]);

  // Simulate click on partner's screen
  const simulateClick = useCallback((xPercent: number, yPercent: number, button: number) => {
    // Create and dispatch a click event at the specified position
    const x = (xPercent / 100) * window.innerWidth;
    const y = (yPercent / 100) * window.innerHeight;
    
    const element = document.elementFromPoint(x, y);
    if (element) {
      const clickEvent = new MouseEvent(button === 2 ? 'contextmenu' : 'click', {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        button: button,
      });
      element.dispatchEvent(clickEvent);
      console.log("[RemoteControl] Simulated click at", x, y);
    }
  }, []);

  // Simulate keyboard event on partner's screen
  const simulateKeyEvent = useCallback((eventType: string, key: string, code: string, modifiers: any) => {
    const activeElement = document.activeElement || document.body;
    const keyEvent = new KeyboardEvent(eventType, {
      bubbles: true,
      cancelable: true,
      key: key,
      code: code,
      ctrlKey: modifiers?.ctrl || false,
      shiftKey: modifiers?.shift || false,
      altKey: modifiers?.alt || false,
      metaKey: modifiers?.meta || false,
    });
    activeElement.dispatchEvent(keyEvent);
    console.log("[RemoteControl] Simulated key event:", eventType, key);
  }, []);

  // Simulate scroll on partner's screen
  const simulateScroll = useCallback((deltaX: number, deltaY: number) => {
    window.scrollBy(deltaX, deltaY);
    console.log("[RemoteControl] Simulated scroll:", deltaX, deltaY);
  }, []);

  // Setup data channel on peer connection
  const setupDataChannel = useCallback((peerConnection: RTCPeerConnection, isInitiator: boolean) => {
    if (isInitiator) {
      // Create data channel
      const channel = peerConnection.createDataChannel("remote-control", {
        ordered: true,
      });
      channel.onopen = () => console.log("[DataChannel] Open (initiator)");
      channel.onclose = () => console.log("[DataChannel] Closed");
      channel.onmessage = handleDataChannelMessage;
      dataChannelRef.current = channel;
    } else {
      // Receive data channel
      peerConnection.ondatachannel = (event) => {
        const channel = event.channel;
        channel.onopen = () => console.log("[DataChannel] Open (receiver)");
        channel.onclose = () => console.log("[DataChannel] Closed");
        channel.onmessage = handleDataChannelMessage;
        dataChannelRef.current = channel;
      };
    }
  }, [handleDataChannelMessage]);

  // Send message via data channel
  const sendControlMessage = useCallback((message: any) => {
    if (dataChannelRef.current && dataChannelRef.current.readyState === "open") {
      dataChannelRef.current.send(JSON.stringify(message));
    } else {
      console.warn("[RemoteControl] Data channel not ready");
    }
  }, []);

  useEffect(() => {
    if (!ticket?.roomId) return;

    const myPeerId = isAdmin ? `admin-${ticket.roomId}` : `provider-${ticket.roomId}`;
    const newPeer = new Peer(myPeerId);

    newPeer.on("open", (id) => {
      console.log("[PeerJS] Connected with peer ID:", id);
      setPeerReady(true);
      setCallStatus("waiting");
    });

    newPeer.on("call", async (call) => {
      console.log("[PeerJS] Incoming call from:", call.peer);
      setCallStatus("calling");
      try {
        if (!localStreamRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          localStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        }
        call.answer(localStreamRef.current);
        currentCallRef.current = call;

        // Setup data channel for remote control (receiver)
        if (call.peerConnection) {
          setupDataChannel(call.peerConnection, false);
        }

        call.on("stream", (remoteStream) => {
          console.log("[PeerJS] Received remote stream");
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
          }
          setIsConnected(true);
          setCallStatus("connected");
        });

        call.on("close", () => {
          console.log("[PeerJS] Call closed");
          setIsConnected(false);
          setCallStatus("ended");
        });

        call.on("error", (err) => {
          console.error("[PeerJS] Call error:", err);
          toast({ title: "Call Error", description: err.message, variant: "destructive" });
        });
      } catch (err) {
        console.error("[PeerJS] Failed to answer call:", err);
        toast({
          title: "Camera/Mic Error",
          description: "Failed to access camera or microphone. Please check permissions.",
          variant: "destructive",
        });
      }
    });

    newPeer.on("error", (err) => {
      console.error("[PeerJS] Peer error:", err);
      if (err.type === "unavailable-id") {
        toast({
          title: "Session Busy",
          description: "Another user is already connected to this session.",
          variant: "destructive",
        });
      } else {
        toast({ title: "Connection Error", description: err.message, variant: "destructive" });
      }
    });

    setPeer(newPeer);

    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      newPeer.destroy();
    };
  }, [ticket?.roomId, isAdmin, toast]);

  const startLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      return stream;
    } catch (err) {
      console.error("Failed to get media stream:", err);
      toast({
        title: "Permission Error",
        description: "Please allow camera and microphone access in your browser settings.",
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const callPeer = useCallback(async () => {
    if (!peer || !ticket?.roomId) {
      toast({ title: "Error", description: "Connection not ready", variant: "destructive" });
      return;
    }

    const remotePeerId = isAdmin ? `provider-${ticket.roomId}` : `admin-${ticket.roomId}`;
    setCallStatus("calling");

    let stream = localStreamRef.current;
    if (!stream) {
      stream = await startLocalStream();
      if (!stream) {
        setCallStatus("waiting");
        return;
      }
    }

    const call = peer.call(remotePeerId, stream);
    currentCallRef.current = call;

    // Setup data channel for remote control (initiator)
    if (call.peerConnection) {
      setupDataChannel(call.peerConnection, true);
    }

    call.on("stream", (remoteStream) => {
      console.log("[PeerJS] Received remote stream");
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
      setIsConnected(true);
      setCallStatus("connected");
    });

    call.on("close", () => {
      setIsConnected(false);
      setCallStatus("ended");
    });

    call.on("error", (err) => {
      console.error("[PeerJS] Call error:", err);
      toast({ title: "Call Error", description: "Could not connect to participant. They may not be online yet.", variant: "destructive" });
      setCallStatus("waiting");
    });
  }, [peer, ticket?.roomId, isAdmin, startLocalStream, toast, setupDataChannel]);

  // Start recording when call is connected (admin only)
  const startRecording = useCallback(() => {
    if (!isAdmin || !remoteVideoRef.current) return;

    try {
      // Capture the remote stream for recording
      const remoteStream = remoteVideoRef.current.srcObject as MediaStream;
      if (!remoteStream) {
        console.warn("[Recording] No remote stream available");
        return;
      }

      // Create a combined stream with remote video/audio and local audio
      const combinedTracks: MediaStreamTrack[] = [...remoteStream.getTracks()];
      
      // Add local audio if available
      if (localStreamRef.current) {
        const localAudioTrack = localStreamRef.current.getAudioTracks()[0];
        if (localAudioTrack) {
          combinedTracks.push(localAudioTrack.clone());
        }
      }

      const combinedStream = new MediaStream(combinedTracks);
      
      // Create MediaRecorder with best available codec
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
        ? "video/webm;codecs=vp8,opus"
        : "video/webm";

      const recorder = new MediaRecorder(combinedStream, { mimeType });
      recordedChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        console.log("[Recording] Stopped, chunks:", recordedChunksRef.current.length);
      };

      recorder.onerror = (event) => {
        console.error("[Recording] Error:", event);
      };

      recorder.start(1000); // Record in 1-second chunks
      mediaRecorderRef.current = recorder;
      setRecordingStartTime(new Date());
      setIsRecording(true);
      console.log("[Recording] Started with mimeType:", mimeType);
      
      toast({
        title: "Recording Started",
        description: "This call is being recorded for quality assurance.",
      });
    } catch (err) {
      console.error("[Recording] Failed to start:", err);
      toast({
        title: "Recording Failed",
        description: "Could not start recording. The call will continue without recording.",
        variant: "destructive",
      });
    }
  }, [isAdmin, toast]);

  // Stop recording and upload
  const stopRecording = useCallback(async () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") {
      return;
    }

    return new Promise<void>((resolve) => {
      const recorder = mediaRecorderRef.current!;
      
      recorder.onstop = async () => {
        console.log("[Recording] Stopped, preparing upload...");
        setIsRecording(false);
        
        if (recordedChunksRef.current.length === 0) {
          console.warn("[Recording] No data recorded");
          resolve();
          return;
        }

        // Calculate duration
        const duration = recordingStartTime 
          ? Math.floor((Date.now() - recordingStartTime.getTime()) / 1000)
          : 0;

        // Create blob from recorded chunks
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        console.log("[Recording] Blob size:", blob.size, "bytes");

        if (blob.size < 1000) {
          console.warn("[Recording] Recording too small, skipping upload");
          resolve();
          return;
        }

        // Upload recording
        setIsUploadingRecording(true);
        try {
          // Request upload URL (returns different info based on storage type)
          const urlRes = await apiRequest("POST", "/api/recordings/request-url", {
            ticketId,
            type: "call",
            contentType: "video/webm",
          });
          const urlData = await urlRes.json();
          const { uploadURL, storageType, objectPath: preSignedPath } = urlData;

          let objectPath: string;
          
          if (storageType === "local") {
            // VPS: Upload using FormData to local endpoint
            const formData = new FormData();
            formData.append("recording", blob, "recording.webm");
            formData.append("ticketId", String(ticketId));
            formData.append("type", "call");
            
            const uploadRes = await fetch(uploadURL, {
              method: "POST",
              body: formData,
              credentials: "include",
            });
            
            if (!uploadRes.ok) {
              throw new Error("Local upload failed");
            }
            
            const uploadData = await uploadRes.json();
            objectPath = uploadData.objectPath;
          } else {
            // Replit: Upload to object storage with presigned URL
            objectPath = preSignedPath;
            
            await fetch(uploadURL, {
              method: "PUT",
              body: blob,
              headers: { "Content-Type": "video/webm" },
            });
          }

          // Save recording info to ticket
          await apiRequest("POST", "/api/recordings/complete", {
            ticketId,
            recordingUrl: objectPath,
            duration,
            storageType,
          });

          console.log("[Recording] Upload complete:", objectPath);
          toast({
            title: "Recording Saved",
            description: "Call recording has been saved successfully.",
          });
        } catch (err) {
          console.error("[Recording] Upload failed:", err);
          toast({
            title: "Recording Upload Failed",
            description: "The recording could not be saved. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsUploadingRecording(false);
          recordedChunksRef.current = [];
          mediaRecorderRef.current = null;
        }
        
        resolve();
      };

      recorder.stop();
    });
  }, [ticketId, recordingStartTime, toast]);

  // Auto-start recording when connected (admin only)
  useEffect(() => {
    if (isAdmin && callStatus === "connected" && !isRecording && remoteVideoRef.current?.srcObject) {
      // Small delay to ensure stream is ready
      const timer = setTimeout(() => {
        startRecording();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isAdmin, callStatus, isRecording, startRecording]);

  const endCall = useCallback(async () => {
    // Stop recording first if active
    if (isAdmin && isRecording) {
      await stopRecording();
    }
    if (currentCallRef.current) {
      currentCallRef.current.close();
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    setIsConnected(false);
    setCallStatus("ended");
    setIsScreenSharing(false);
  }, [isAdmin, isRecording, stopRecording]);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  }, []);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
        screenStreamRef.current = null;
      }
      if (localStreamRef.current && localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      // Replace track back to camera in active call
      if (currentCallRef.current && localStreamRef.current) {
        const videoTrack = localStreamRef.current.getVideoTracks()[0];
        const sender = currentCallRef.current.peerConnection?.getSenders().find(s => s.track?.kind === 'video');
        if (sender && videoTrack) {
          sender.replaceTrack(videoTrack);
        }
      }
      setIsScreenSharing(false);
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });
        screenStreamRef.current = screenStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        // Replace video track in active call with screen
        if (currentCallRef.current) {
          const screenTrack = screenStream.getVideoTracks()[0];
          const sender = currentCallRef.current.peerConnection?.getSenders().find(s => s.track?.kind === 'video');
          if (sender && screenTrack) {
            sender.replaceTrack(screenTrack);
          }
        }
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          if (localStreamRef.current && localVideoRef.current) {
            localVideoRef.current.srcObject = localStreamRef.current;
          }
          // Replace track back to camera when user stops sharing
          if (currentCallRef.current && localStreamRef.current) {
            const videoTrack = localStreamRef.current.getVideoTracks()[0];
            const sender = currentCallRef.current.peerConnection?.getSenders().find(s => s.track?.kind === 'video');
            if (sender && videoTrack) {
              sender.replaceTrack(videoTrack);
            }
          }
        };
        setIsScreenSharing(true);
        toast({ title: "Screen sharing started", description: "Your screen is now visible to the other participant." });
      } catch (err: any) {
        console.error("Screen share error:", err);
        if (err.name === 'NotAllowedError') {
          toast({ title: "Screen Share Cancelled", description: "Screen sharing was cancelled or denied.", variant: "default" });
        } else {
          toast({ title: "Screen Share Error", description: "Failed to start screen sharing. Please try again.", variant: "destructive" });
        }
      }
    }
  }, [isScreenSharing, toast]);

  // Remote control actions
  const requestRemoteControl = useCallback(() => {
    sendControlMessage({ type: "control_request" });
    setRemoteControlRequested(true);
    toast({
      title: "Control Requested",
      description: "Waiting for partner to grant control...",
    });
  }, [sendControlMessage, toast]);

  const grantRemoteControl = useCallback(() => {
    sendControlMessage({ type: "control_granted" });
    setRemoteControlRequested(false);
    setRemoteControlGranted(true);
    toast({
      title: "Control Granted",
      description: "Admin now has control of your screen.",
    });
  }, [sendControlMessage, toast]);

  const denyRemoteControl = useCallback(() => {
    sendControlMessage({ type: "control_denied" });
    setRemoteControlRequested(false);
    toast({
      title: "Control Denied",
      description: "You denied the control request.",
    });
  }, [sendControlMessage, toast]);

  const revokeRemoteControl = useCallback(() => {
    sendControlMessage({ type: "control_revoked" });
    setRemoteControlGranted(false);
    setRemoteMousePos(null);
    toast({
      title: "Control Revoked",
      description: "Remote control has been stopped.",
    });
  }, [sendControlMessage, toast]);

  const stopControlling = useCallback(() => {
    sendControlMessage({ type: "control_revoked" });
    setIsControlling(false);
    setRemoteControlGranted(false);
    toast({
      title: "Control Stopped",
      description: "You stopped controlling the remote screen.",
    });
  }, [sendControlMessage, toast]);

  // Handle mouse events when admin is controlling
  const handleRemoteMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAdmin || !isControlling || !remoteVideoContainerRef.current) return;
    
    const rect = remoteVideoContainerRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    
    sendControlMessage({
      type: "mouse_move",
      x: xPercent,
      y: yPercent,
    });
  }, [isAdmin, isControlling, sendControlMessage]);

  const handleRemoteClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAdmin || !isControlling || !remoteVideoContainerRef.current) return;
    
    e.preventDefault();
    const rect = remoteVideoContainerRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    
    sendControlMessage({
      type: "mouse_click",
      x: xPercent,
      y: yPercent,
      button: e.button,
    });
  }, [isAdmin, isControlling, sendControlMessage]);

  const handleRemoteScroll = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (!isAdmin || !isControlling) return;
    
    sendControlMessage({
      type: "scroll",
      deltaX: e.deltaX,
      deltaY: e.deltaY,
    });
  }, [isAdmin, isControlling, sendControlMessage]);

  // Keyboard event handler for remote control
  useEffect(() => {
    if (!isAdmin || !isControlling) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default for most keys when controlling
      if (e.target === document.body || (e.target as HTMLElement)?.closest('[data-remote-control]')) {
        e.preventDefault();
        sendControlMessage({
          type: "key_event",
          eventType: "keydown",
          key: e.key,
          code: e.code,
          modifiers: {
            ctrl: e.ctrlKey,
            shift: e.shiftKey,
            alt: e.altKey,
            meta: e.metaKey,
          },
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.target === document.body || (e.target as HTMLElement)?.closest('[data-remote-control]')) {
        e.preventDefault();
        sendControlMessage({
          type: "key_event",
          eventType: "keyup",
          key: e.key,
          code: e.code,
          modifiers: {
            ctrl: e.ctrlKey,
            shift: e.shiftKey,
            alt: e.altKey,
            meta: e.metaKey,
          },
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isAdmin, isControlling, sendControlMessage]);

  const toggleFullScreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullScreen(true);
    } else {
      document.exitFullscreen();
      setIsFullScreen(false);
    }
  }, []);

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[400px]" data-testid="loading-call">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!ticket) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <AlertCircle className="w-12 h-12 text-destructive" />
          <h2 className="text-xl font-semibold">Ticket Not Found</h2>
          <p className="text-muted-foreground">The support ticket could not be loaded.</p>
          <Button onClick={() => navigate(isAdmin ? "/admin/support-queue" : "/support")}>
            Go Back
          </Button>
        </div>
      </AppShell>
    );
  }

  if (ticket.status !== "in_progress") {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4" data-testid="session-not-started">
          <AlertCircle className="w-12 h-12 text-yellow-500" />
          <h2 className="text-xl font-semibold">Session Not Started</h2>
          <p className="text-muted-foreground text-center max-w-md">
            {isAdmin 
              ? "Please start the session from the Support Queue before joining the call."
              : "The admin has not started the session yet. Please wait for the scheduled time."}
          </p>
          <div className="flex items-center gap-2">
            <Badge>{ticket.status.replace(/_/g, " ")}</Badge>
          </div>
          <Button onClick={() => navigate(isAdmin ? "/admin/support-queue" : "/support")}>
            Go Back
          </Button>
        </div>
      </AppShell>
    );
  }

  if (!ticket.roomId) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <AlertCircle className="w-12 h-12 text-destructive" />
          <h2 className="text-xl font-semibold">Session Error</h2>
          <p className="text-muted-foreground">No room ID found for this session.</p>
          <Button onClick={() => navigate(isAdmin ? "/admin/support-queue" : "/support")}>
            Go Back
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-6xl mx-auto" data-testid="support-call-page">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold" data-testid="text-call-title">
            Support Call - Ticket #{ticket.ticketNumber}
          </h1>
          <p className="text-sm text-muted-foreground">
            {ticket.tariffName} - {isAdmin ? `${ticket.providerName} (${ticket.shopName})` : "Admin Support"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isRecording && (
            <Badge className="bg-red-500 animate-pulse flex items-center gap-1" data-testid="badge-recording">
              <Circle className="w-2 h-2 fill-current" />
              Recording
            </Badge>
          )}
          {isUploadingRecording && (
            <Badge className="bg-blue-500 flex items-center gap-1" data-testid="badge-uploading">
              <Loader2 className="w-3 h-3 animate-spin" />
              Saving...
            </Badge>
          )}
          <Badge className={callStatus === "connected" ? "bg-green-500" : callStatus === "calling" ? "bg-yellow-500" : "bg-gray-500"}>
            {callStatus === "initializing" && "Initializing..."}
            {callStatus === "waiting" && "Waiting for participant"}
            {callStatus === "calling" && "Calling..."}
            {callStatus === "connected" && "Connected"}
            {callStatus === "ended" && "Call Ended"}
          </Badge>
        </div>
      </div>

      <div ref={containerRef} className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div 
            ref={remoteVideoContainerRef}
            className={`relative aspect-video bg-black rounded-lg overflow-hidden ${isControlling ? 'cursor-none' : ''}`}
            data-remote-control={isControlling ? "true" : undefined}
            onMouseMove={handleRemoteMouseMove}
            onClick={handleRemoteClick}
            onContextMenu={handleRemoteClick}
            onWheel={handleRemoteScroll}
            tabIndex={isControlling ? 0 : undefined}
          >
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover pointer-events-none"
              data-testid="video-remote"
            />
            {!isConnected && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2">
                {callStatus === "initializing" && <Loader2 className="w-8 h-8 animate-spin" />}
                <p>
                  {callStatus === "initializing" && "Setting up connection..."}
                  {callStatus === "waiting" && "Waiting for participant to join..."}
                  {callStatus === "calling" && "Calling participant..."}
                  {callStatus === "ended" && "Call has ended"}
                </p>
              </div>
            )}
            
            {/* Remote mouse cursor overlay (shown on partner's screen) */}
            {!isAdmin && remoteControlGranted && remoteMousePos && (
              <div 
                className="absolute pointer-events-none z-50"
                style={{
                  left: `${remoteMousePos.x}%`,
                  top: `${remoteMousePos.y}%`,
                  transform: 'translate(-2px, -2px)',
                }}
              >
                <MousePointer2 className="w-6 h-6 text-blue-500 drop-shadow-lg" />
              </div>
            )}
            
            {/* Control status indicator */}
            {isControlling && (
              <div className="absolute top-2 left-2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <MousePointer2 className="w-3 h-3" />
                Controlling
              </div>
            )}
            {!isAdmin && remoteControlGranted && (
              <div className="absolute top-2 left-2 bg-yellow-500 text-black px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <Hand className="w-3 h-3" />
                Admin Controlling
              </div>
            )}
            
            <div className="absolute bottom-4 right-4 w-32 h-24 md:w-48 md:h-36 bg-black rounded-lg overflow-hidden border-2 border-white shadow-lg">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                data-testid="video-local"
              />
              {!localStreamRef.current && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-white text-xs">
                  Camera off
                </div>
              )}
            </div>
          </div>
          
          {/* Remote control request notification for partner */}
          {!isAdmin && remoteControlRequested && !remoteControlGranted && (
            <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MousePointer2 className="w-5 h-5 text-yellow-600" />
                <span className="font-medium text-yellow-800 dark:text-yellow-200">Admin is requesting to control your screen</span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={grantRemoteControl} data-testid="button-grant-control">
                  Allow
                </Button>
                <Button size="sm" variant="outline" onClick={denyRemoteControl} data-testid="button-deny-control">
                  Deny
                </Button>
              </div>
            </div>
          )}
          
          {/* Partner can revoke control */}
          {!isAdmin && remoteControlGranted && (
            <div className="bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Hand className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-800 dark:text-blue-200">Admin is controlling your screen</span>
              </div>
              <Button size="sm" variant="destructive" onClick={revokeRemoteControl} data-testid="button-revoke-control">
                Stop Control
              </Button>
            </div>
          )}

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Button
              variant={isVideoEnabled ? "outline" : "destructive"}
              size="icon"
              onClick={toggleVideo}
              data-testid="button-toggle-video"
            >
              {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </Button>
            <Button
              variant={isAudioEnabled ? "outline" : "destructive"}
              size="icon"
              onClick={toggleAudio}
              data-testid="button-toggle-audio"
            >
              {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </Button>
            <Button
              variant={isScreenSharing ? "default" : "outline"}
              size="icon"
              onClick={toggleScreenShare}
              disabled={!isConnected}
              data-testid="button-toggle-screen"
            >
              {isScreenSharing ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={toggleFullScreen}
              data-testid="button-fullscreen"
            >
              {isFullScreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </Button>
            
            {/* Remote control button (admin only) */}
            {isAdmin && isConnected && (
              isControlling ? (
                <Button
                  variant="default"
                  onClick={stopControlling}
                  data-testid="button-stop-control"
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  <MousePointer2 className="w-5 h-5 mr-2" />
                  Stop Control
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={requestRemoteControl}
                  disabled={remoteControlRequested}
                  data-testid="button-request-control"
                >
                  <MousePointer2 className="w-5 h-5 mr-2" />
                  {remoteControlRequested ? "Requesting..." : "Request Control"}
                </Button>
              )
            )}
            
            {callStatus === "connected" ? (
              <Button
                variant="destructive"
                onClick={endCall}
                data-testid="button-end-call"
              >
                <PhoneOff className="w-5 h-5 mr-2" />
                End Call
              </Button>
            ) : callStatus === "waiting" ? (
              <Button
                onClick={callPeer}
                disabled={!peerReady}
                data-testid="button-start-call"
              >
                <Phone className="w-5 h-5 mr-2" />
                Call Participant
              </Button>
            ) : callStatus === "calling" ? (
              <Button variant="outline" disabled>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Calling...
              </Button>
            ) : callStatus === "ended" ? (
              <Button
                onClick={() => navigate(isAdmin ? "/admin/support-queue" : "/support")}
                data-testid="button-leave"
              >
                Leave Session
              </Button>
            ) : null}
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Session Info</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              <div>
                <span className="text-muted-foreground">Ticket:</span>{" "}
                <span className="font-mono font-medium">{ticket.ticketNumber}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Service:</span>{" "}
                <span className="font-medium">{ticket.tariffName}</span>
              </div>
              {isAdmin && (
                <>
                  <div>
                    <span className="text-muted-foreground">Partner:</span>{" "}
                    <span className="font-medium">{ticket.providerName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>{" "}
                    <span className="font-medium">{ticket.providerPhone}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Issue Description</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p>{ticket.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Connection Status</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${peerReady ? "bg-green-500" : "bg-yellow-500"}`} />
                <span>{peerReady ? "Connected to server" : "Connecting..."}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-gray-400"}`} />
                <span>{isConnected ? "Peer connected" : "Waiting for peer"}</span>
              </div>
            </CardContent>
          </Card>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate(isAdmin ? "/admin/support-queue" : "/support")}
            data-testid="button-back"
          >
            Back to {isAdmin ? "Support Queue" : "Dashboard"}
          </Button>
        </div>
      </div>
      </div>
    </AppShell>
  );
}
