import type {
	DirectConversation,
	Embed,
	ExternalAuthor,
	MessageAttachment,
	VoiceState
} from './models';

// ── shared ─────────────────────────────────────────────

export type PresenceStatus = 'online' | 'offline' | 'away' | 'busy';

export interface PresenceMember {
	user_id: string;
	status: PresenceStatus;
	status_message: string | null;
	user_voice: string[];
}

export interface VoiceError {
	channel_id?: string;
	peer_id?: string;
	// Reused by the generic `error` event and dedicated voice errors.
	type: 'error';
	message: string;
	code: VoiceErrorCode | null;
}

// The 8 machine-readable voice error codes (F20).
export type VoiceErrorCode =
	| 'voice-not-found'
	| 'voice-forbidden'
	| 'voice-room-full'
	| 'voice-already-in-room'
	| 'voice-codec-unsupported'
	| 'voice-invalid-sdp'
	| 'voice-rate-limited'
	| 'voice-room-closed';

// ── outbound (server → client, 27 types, F24) ──────────

// message — F1: no reactions/embeds/user_reactions (embeds chegam depois, por
// message_embeds_update). webhook_id/external_author presentes somente em
// mensagens enviadas por webhook (author_id vazio nesse caso).
export interface WsMessage {
	type: 'message';
	id: string;
	channel_id: string;
	author_id: string;
	content: string;
	created_at: string;
	reply_to: string | null;
	attachments?: MessageAttachment[];
	webhook_id?: string | null;
	external_author?: ExternalAuthor | null;
}

// message_edit
export interface WsMessageEdit {
	type: 'message_edit';
	id: string;
	channel_id: string;
	content: string;
	edited_at: string;
}

// message_delete
export interface WsMessageDelete {
	type: 'message_delete';
	id: string;
	channel_id: string;
}

// message_pin — no channel_id.
export interface WsMessagePin {
	type: 'message_pin';
	message_id: string;
	is_pinned: boolean;
}

// channel_create — F4: no permissions/created_at.
export interface WsChannelCreate {
	type: 'channel_create';
	channel_id: string;
	name: string;
	channel_type: 'text' | 'category' | 'voice';
	position: number;
	topic: string | null;
}

// channel_update
export interface WsChannelUpdate {
	type: 'channel_update';
	channel_id: string;
	name: string;
	position: number;
	topic: string | null;
}

// channel_delete
export interface WsChannelDelete {
	type: 'channel_delete';
	channel_id: string;
}

// typing
export interface WsTyping {
	type: 'typing';
	channel_id: string;
	user_id: string;
	is_typing: boolean;
}

// avatar_update
export interface WsAvatarUpdate {
	type: 'avatar_update';
	user_id: string;
}

// dm_update — private rail state for the authenticated user.
export interface WsDmUpdate {
	type: 'dm_update';
	dm: DirectConversation;
}

// presence_update
export interface WsPresenceUpdate {
	type: 'presence_update';
	user_id: string;
	status: PresenceStatus;
	status_message: string | null;
	typing: string | null;
	nickname: string | null;
}

// presence_sync — unicast on connect.
export interface WsPresenceSync {
	type: 'presence_sync';
	members: PresenceMember[];
}

// heartbeat_ack
export interface WsHeartbeatAck {
	type: 'heartbeat_ack';
}

// error
export interface WsError {
	channel_id?: string;
	peer_id?: string;
	type: 'error';
	message: string;
	code: string | null;
}

// message_embeds_update — lista ATUAL de embeds da mensagem (mesma forma do
// campo `embeds` de GET /channels/:channel_id/messages). Metadados apenas, sem
// image_data: a mídia é buscada sob demanda por GET /embeds/:embed_id e
// GET /embeds/:embed_id/video. O cliente substitui o que tem em cache, sem diff.
export interface WsMessageEmbedsUpdate {
	type: 'message_embeds_update';
	channel_id: string;
	message_id: string;
	embeds: Embed[];
}

// user_join
export interface WsUserJoin {
	type: 'user_join';
	user_id: string;
}

// react_update — no channel_id, no user_id (F2).
export interface WsReactUpdate {
	type: 'react_update';
	message_id: string;
	emoji_id: string | null;
	unicode: string | null;
	count: number;
}

// new_notification — unicast; id may be ephemeral (F3).
export interface WsNewNotification {
	type: 'new_notification';
	id: string;
	// author of the message.
	user_id: string;
	message_id: string;
	// Truncated to 512 chars.
	message_content: string;
}

// role_add — no role name/color (client must refetch).
export interface WsRoleAdd {
	type: 'role_add';
	user_id: string;
	role_id: string;
}

// role_remove
export interface WsRoleRemove {
	type: 'role_remove';
	user_id: string;
	role_id: string;
}

// attachment_moderation_update
export interface WsAttachmentModerationUpdate {
	type: 'attachment_moderation_update';
	channel_id: string;
	message_id: string;
	attachment_id: string;
	status: string;
}

// voice_joined — unicast to the joining connection.
export interface WsVoiceJoined {
	peer_id?: string;
	video_codec?: 'vp8' | 'vp9' | 'h264';
	type: 'voice_joined';
	channel_id: string;
	members: VoiceState[];
	active_speakers: string[];
}

// voice_answer — unicast.
export interface WsVoiceAnswer {
	peer_id?: string;
	type: 'voice_answer';
	channel_id: string;
	sdp: string;
}

// voice_offer — server-initiated renegotiation.
export interface WsVoiceOffer {
	peer_id?: string;
	type: 'voice_offer';
	channel_id: string;
	sdp: string;
}

// voice_ice_candidate — unicast.
export interface WsVoiceIceCandidate {
	peer_id?: string;
	type: 'voice_ice_candidate';
	channel_id: string;
	candidate: string;
	sdp_mid: string | null;
	sdp_mline_index: number | null;
}

// voice_state_update
export interface WsVoiceStateUpdate {
	type: 'voice_state_update';
	channel_id: string;
	user_id: string;
	muted: boolean;
	camera_on: boolean;
	screen_sharing: boolean;
	// true quando a faixa de áudio da transmissão já chegou ao SFU e pode ser
	// assinada com track_subscribe kind=screen_audio.
	screen_audio?: boolean;
}

// voice_leave
export interface WsVoiceLeave {
	peer_id?: string;
	type: 'voice_leave';
	channel_id: string;
	user_id: string;
}

// active_speaker_update
export interface WsActiveSpeakerUpdate {
	type: 'active_speaker_update';
	channel_id: string;
	user_ids: string[] | null;
}

// 'audio' = microfone (papo-audio-N); 'screen_audio' = áudio da transmissão
// do usuário (papo-screen-audio-N).
export type VoiceAudioRouteKind = 'audio' | 'screen_audio';

export interface WsVoiceAudioRoute {
	track_id: string;
	user_id: string;
	kind?: VoiceAudioRouteKind;
}

// Snapshot unicast, específico do subscriber, de track SFU -> publisher.
export interface WsVoiceAudioRoutes {
	peer_id?: string;
	revision?: number;
	type: 'voice_audio_routes';
	channel_id: string;
	routes: WsVoiceAudioRoute[];
}

export interface WsVoiceVideoRoute {
	track_id: string;
	user_id: string;
	kind: 'video' | 'screen';
	rtp_route_id: number;
}

export interface WsVoiceVideoRoutes {
	type: 'voice_video_routes';
	channel_id: string;
	peer_id: string;
	revision: number;
	routes: WsVoiceVideoRoute[];
}

export type WsOutbound =
	| WsMessage
	| WsMessageEdit
	| WsMessageDelete
	| WsMessagePin
	| WsChannelCreate
	| WsChannelUpdate
	| WsChannelDelete
	| WsTyping
	| WsAvatarUpdate
	| WsDmUpdate
	| WsPresenceUpdate
	| WsPresenceSync
	| WsHeartbeatAck
	| WsError
	| WsMessageEmbedsUpdate
	| WsUserJoin
	| WsReactUpdate
	| WsNewNotification
	| WsRoleAdd
	| WsRoleRemove
	| WsAttachmentModerationUpdate
	| WsVoiceJoined
	| WsVoiceAnswer
	| WsVoiceOffer
	| WsVoiceIceCandidate
	| WsVoiceStateUpdate
	| WsVoiceLeave
	| WsActiveSpeakerUpdate
	| WsVoiceAudioRoutes
	| WsVoiceVideoRoutes;

// ── inbound (client → server, 13 types, F24) ──────────

// typing
export interface WsTypingInbound {
	type: 'typing';
	channel_id: string;
}

// presence_activity — real user interaction, distinct from keepalive.
export interface WsPresenceActivity {
	type: 'presence_activity';
}

// heartbeat
export interface WsHeartbeat {
	type: 'heartbeat';
}

// voice_join
export interface WsVoiceJoin {
	type: 'voice_join';
	channel_id: string;
}

// voice_leave
export interface WsVoiceLeaveInbound {
	type: 'voice_leave';
	channel_id: string;
}

// voice_offer
export interface WsVoiceOfferInbound {
	type: 'voice_offer';
	channel_id: string;
	sdp: string;
}

// voice_answer
export interface WsVoiceAnswerInbound {
	type: 'voice_answer';
	channel_id: string;
	sdp: string;
}

// voice_ice_candidate
export interface WsVoiceIceCandidateInbound {
	type: 'voice_ice_candidate';
	channel_id: string;
	candidate: string;
	sdp_mid: string | null;
	sdp_mline_index: number | null;
}

// track_subscribe
export interface WsTrackSubscribe {
	type: 'track_subscribe';
	channel_id: string;
	publisher_id: string;
	kind: 'video' | 'screen' | 'screen_audio';
}

// track_unsubscribe
export interface WsTrackUnsubscribe {
	type: 'track_unsubscribe';
	channel_id: string;
	publisher_id: string;
	kind: 'video' | 'screen' | 'screen_audio';
}

// voice_mute
export interface WsVoiceMute {
	type: 'voice_mute';
	channel_id: string;
	muted: boolean;
}

// voice_camera
export interface WsVoiceCamera {
	type: 'voice_camera';
	channel_id: string;
	on: boolean;
}

// screen_share_start
export interface WsScreenShareStart {
	type: 'screen_share_start';
	channel_id: string;
}

// screen_share_stop
export interface WsScreenShareStop {
	type: 'screen_share_stop';
	channel_id: string;
}

export type WsInbound =
	| WsTypingInbound
	| WsPresenceActivity
	| WsHeartbeat
	| WsVoiceJoin
	| WsVoiceLeaveInbound
	| WsVoiceOfferInbound
	| WsVoiceAnswerInbound
	| WsVoiceIceCandidateInbound
	| WsTrackSubscribe
	| WsTrackUnsubscribe
	| WsVoiceMute
	| WsVoiceCamera
	| WsScreenShareStart
	| WsScreenShareStop;
