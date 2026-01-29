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

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const currentCallRef = useRef<MediaConnection | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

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
  }, [peer, ticket?.roomId, isAdmin, startLocalStream, toast]);

  const endCall = useCallback(() => {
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
  }, []);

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
        <Badge className={callStatus === "connected" ? "bg-green-500" : callStatus === "calling" ? "bg-yellow-500" : "bg-gray-500"}>
          {callStatus === "initializing" && "Initializing..."}
          {callStatus === "waiting" && "Waiting for participant"}
          {callStatus === "calling" && "Calling..."}
          {callStatus === "connected" && "Connected"}
          {callStatus === "ended" && "Call Ended"}
        </Badge>
      </div>

      <div ref={containerRef} className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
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
