import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Peer, { MediaConnection } from "peerjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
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
  Copy,
  Check,
} from "lucide-react";

interface TicketDetails {
  id: number;
  ticketNumber: string;
  roomId: string | null;
  status: string;
  providerName: string;
  shopName: string;
  tariffName: string;
  description: string;
}

export default function SupportCall() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [peer, setPeer] = useState<Peer | null>(null);
  const [peerId, setPeerId] = useState<string>("");
  const [remotePeerId, setRemotePeerId] = useState<string>("");
  const [isConnected, setIsConnected] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "connected" | "ended">("idle");

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const currentCallRef = useRef<MediaConnection | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: ticket, isLoading } = useQuery<TicketDetails>({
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
  });

  useEffect(() => {
    const newPeer = new Peer();

    newPeer.on("open", (id) => {
      setPeerId(id);
      console.log("[PeerJS] My peer ID:", id);
    });

    newPeer.on("call", async (call) => {
      console.log("[PeerJS] Incoming call from:", call.peer);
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
          description: "Failed to access camera or microphone",
          variant: "destructive",
        });
      }
    });

    newPeer.on("error", (err) => {
      console.error("[PeerJS] Peer error:", err);
      toast({ title: "Connection Error", description: err.message, variant: "destructive" });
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
  }, [toast]);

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
        description: "Please allow camera and microphone access",
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const callPeer = useCallback(async () => {
    if (!peer || !remotePeerId) {
      toast({ title: "Error", description: "Please enter a peer ID to call", variant: "destructive" });
      return;
    }

    setCallStatus("calling");

    let stream = localStreamRef.current;
    if (!stream) {
      stream = await startLocalStream();
      if (!stream) {
        setCallStatus("idle");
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
      toast({ title: "Call Error", description: err.message, variant: "destructive" });
      setCallStatus("idle");
    });
  }, [peer, remotePeerId, startLocalStream, toast]);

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
      setIsScreenSharing(false);
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        screenStreamRef.current = screenStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          if (localStreamRef.current && localVideoRef.current) {
            localVideoRef.current.srcObject = localStreamRef.current;
          }
        };
        setIsScreenSharing(true);
        toast({ title: "Screen sharing started", description: "Your screen is now visible to the other participant" });
      } catch (err) {
        console.error("Screen share error:", err);
        toast({ title: "Screen Share Error", description: "Failed to start screen sharing", variant: "destructive" });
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

  const copyPeerId = useCallback(() => {
    navigator.clipboard.writeText(peerId);
    setCopied(true);
    toast({ title: "Copied", description: "Your ID has been copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  }, [peerId, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" data-testid="loading-call">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto" data-testid="support-call-page">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold" data-testid="text-call-title">
            Support Call - Ticket #{ticket?.ticketNumber}
          </h1>
          <p className="text-sm text-muted-foreground">
            {ticket?.tariffName} - {ticket?.providerName || ticket?.shopName}
          </p>
        </div>
        <Badge className={callStatus === "connected" ? "bg-green-500" : "bg-gray-500"}>
          {callStatus === "idle" && "Ready"}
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
              <div className="absolute inset-0 flex items-center justify-center text-white">
                <p>Waiting for participant to join...</p>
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
            ) : callStatus === "idle" ? (
              <Button
                onClick={callPeer}
                disabled={!remotePeerId}
                data-testid="button-start-call"
              >
                <Phone className="w-5 h-5 mr-2" />
                Start Call
              </Button>
            ) : (
              <Button variant="outline" disabled>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {callStatus === "calling" ? "Calling..." : "Reconnecting..."}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your Call ID</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-muted rounded text-sm font-mono break-all">
                  {peerId || "Connecting..."}
                </code>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyPeerId}
                  disabled={!peerId}
                  data-testid="button-copy-id"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Share this ID with the other participant so they can call you
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Call Participant</CardTitle>
            </CardHeader>
            <CardContent>
              <input
                type="text"
                value={remotePeerId}
                onChange={(e) => setRemotePeerId(e.target.value)}
                placeholder="Enter participant's ID"
                className="w-full p-2 border rounded text-sm"
                data-testid="input-remote-peer-id"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Enter the other participant's ID to initiate the call
              </p>
            </CardContent>
          </Card>

          {ticket && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Issue Details</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <div>
                  <span className="text-muted-foreground">Service:</span>{" "}
                  <span className="font-medium">{ticket.tariffName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Description:</span>
                  <p className="mt-1">{ticket.description}</p>
                </div>
              </CardContent>
            </Card>
          )}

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
  );
}
