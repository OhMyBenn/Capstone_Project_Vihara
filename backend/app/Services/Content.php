<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class Content
{
    public function published(): array
    {
        return [
            'today' => today()->toDateString(),
            ...$this->read(),
        ];
    }

    public function read(bool $public = true): array
    {
        $today = today();
        $albums = DB::table('albums')->orderByDesc('date')->orderBy('slug');
        if ($public) {
            $albums->whereBetween('date', [$today->copy()->subYearNoOverflow()->toDateString(), $today->toDateString()]);
        }
        $events = DB::table('celebrations')->orderBy('date')->orderBy('slug')->get();
        foreach ($events as $event) {
            $event->preparations = json_decode($event->preparations, true, flags: JSON_THROW_ON_ERROR);
            $event->sample = (bool) $event->sample;
            $event->uposatha = (bool) $event->uposatha;
            if ($public && $event->uposatha) {
                $event->dates = Uposatha::dates($event->date);
                $next = collect($event->dates)->firstWhere('date', '>=', $today->toDateString());
                if ($next) {
                    $event->date = $next['date'];
                    $event->phase = $next['phase'];
                }
            }
        }

        return [
            'profile' => DB::table('profiles')->first(['name', 'subtitle', 'intro', 'history', 'established', 'address', 'drive_folder']),
            'events' => $events->sortBy('date')->values(),
            'albums' => $albums->get()->map(function ($album) {
                $album->sample = (bool) $album->sample;

                return $album;
            }),
        ];
    }

    public function replace(array $data): void
    {
        $folder = ['present', 'nullable', 'string', 'regex:/^[a-zA-Z0-9_-]{10,200}$/D'];
        $short = ['required', 'string', 'max:255'];
        $rules = [
            'profile' => ['required', 'array:name,subtitle,intro,history,established,address,drive_folder'],
            'profile.name' => $short,
            'profile.subtitle' => 'sometimes|required|string|max:255',
            'profile.intro' => 'required|string',
            'profile.history' => 'present|nullable|string',
            'profile.established' => 'present|nullable|string|max:255',
            'profile.address' => 'present|nullable|string|max:255',
            'profile.drive_folder' => $folder,
            'events' => 'present|array|list',
            'events.*' => 'array:slug,title,date,time,image,observance,meaning,preparations,activities,sample,uposatha',
            'events.*.uposatha' => 'boolean:strict',
            'events.*.time' => 'present|nullable|string|max:255',
            'events.*.observance' => $short,
            'events.*.meaning' => 'required|string',
            'events.*.preparations' => 'required|array|list|min:1',
            'events.*.preparations.*' => 'required|string',
            'events.*.activities' => 'required|string',
            'albums' => 'present|array|list',
            'albums.*' => 'array:slug,title,date,image,description,drive_folder,sample',
            'albums.*.drive_folder' => $folder,
            'albums.*.description' => 'required|string',
        ];
        foreach (['events', 'albums'] as $key) {
            $rules["$key.*.slug"] = ['required', 'string', 'distinct', 'max:100', 'regex:/^[a-z0-9-]+$/D'];
            $rules["$key.*.title"] = $short;
            $rules["$key.*.date"] = 'required|date_format:Y-m-d';
            $rules["$key.*.image"] = ['required', 'string', 'max:2048', 'regex:~^(?:/images/[\w.-]+|https://\S+)$~D'];
            $rules["$key.*.sample"] = ['required', 'boolean:strict'];
        }
        $content = Validator::make($data, $rules)->validate();

        DB::transaction(function () use ($content) {
            DB::table('profiles')->delete();
            DB::table('profiles')->insert($content['profile']);
            DB::table('celebrations')->delete();
            foreach ($content['events'] as $event) {
                $event['preparations'] = json_encode($event['preparations'], JSON_THROW_ON_ERROR);
                DB::table('celebrations')->insert($event);
            }
            DB::table('albums')->delete();
            DB::table('albums')->insert($content['albums']);
        });
    }
}
